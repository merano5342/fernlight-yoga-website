import { z } from "zod";
import { isValidDate, isValidTime } from "@/lib/schedule/class-id";
import type { ClassType, DayKey, Plan, ScheduleException, SiteData, Slot, Studio, Teacher } from "@/lib/schedule/types";
import type { Tabs } from "./serialize";

export const SITE_TABS = ["studio", "class_types", "teachers", "schedule", "exceptions", "pricing"] as const;

const DAYS: DayKey[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
const id = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "use lowercase letters, numbers and dashes");
const time = z.string().refine(isValidTime, "time must look like 06:30");
const date = z.string().refine(isValidDate, "date must look like 2026-11-26");
const truthy = (v: string | undefined) => /^(true|yes|y|1|x|✓)$/i.test((v ?? "").trim());

const classTypeRow = z.object({
  id,
  name: z.string().min(1),
  minutes: z.coerce.number().int().positive(),
  level: z.coerce.number().int().min(1).max(5),
  level_label: z.string().min(1),
  blurb: z.string().default(""),
});
const teacherRow = z.object({
  id,
  name: z.string().min(1),
  role: z.string().default(""),
  bio: z.string().default(""),
  photo: z.string().default(""),
  tone: z.enum(["forest", "clay", "sage"]).catch("forest"),
});
const slotRow = z.object({ day: z.enum(DAYS as [DayKey, ...DayKey[]]), time, type: id, teacher: id });
const exceptionRow = z.object({ date, time: z.union([z.literal(""), time]).default("") });
const planRow = z.object({
  name: z.string().min(1),
  price: z.string().min(1),
  per: z.string().default(""),
  features: z.string().default(""),
  featured: z.string().default(""),
  tag: z.string().default(""),
});

/** Header-keyed records; blank rows dropped; cells trimmed. */
function records(rows: string[][] | undefined): { row: number; rec: Record<string, string> }[] {
  if (!rows || rows.length === 0) return [];
  const header = rows[0].map((h) => h.trim().toLowerCase());
  return rows
    .slice(1)
    .map((r, i) => ({ row: i + 2, cells: r.map((c) => (c ?? "").trim()) }))
    .filter(({ cells }) => cells.some((c) => c !== ""))
    .map(({ row, cells }) => ({ row, rec: Object.fromEntries(header.map((h, j) => [h, cells[j] ?? ""])) }));
}

export function parseSiteData(tabs: Tabs): { data: SiteData; warnings: string[] } {
  const warnings: string[] = [];
  const warn = (tab: string, row: number, msg: string) => warnings.push(`${tab} row ${row}: ${msg}`);

  function each<T>(tab: string, schema: z.ZodType<T>, fn: (v: T, row: number) => void) {
    for (const { row, rec } of records(tabs[tab])) {
      const r = schema.safeParse(rec);
      if (r.success) fn(r.data, row);
      else warn(tab, row, r.error.issues.map((i) => `${i.path.join(".")} ${i.message}`).join("; "));
    }
  }

  // studio (key/value)
  const kv = Object.fromEntries(records(tabs.studio).map(({ rec }) => [rec.key, rec.value]));
  const capacity = Number(kv.capacity);
  if (!kv.capacity || !Number.isInteger(capacity) || capacity <= 0) {
    throw new Error("studio sheet: capacity is missing or not a positive whole number");
  }
  const studio: Studio = {
    name: kv.name ?? "",
    tagline: kv.tagline ?? "",
    street: kv.street ?? "",
    city: kv.city ?? "",
    region: kv.region ?? "",
    postalCode: kv.postal_code ?? "",
    phone: kv.phone ?? "",
    email: kv.email ?? "",
    hours: (kv.hours ?? "")
      .split("|")
      .map((p) => p.split("="))
      .filter((p) => p.length === 2 && p[0].trim())
      .map(([label, value]) => ({ label: label.trim(), value: value.trim() })),
    mapEmbedUrl: kv.map_embed_url ?? "",
    mapLink: kv.map_link ?? "",
    capacity,
  };

  const classTypes: Record<string, ClassType> = {};
  each("class_types", classTypeRow, (c) => {
    classTypes[c.id] = {
      id: c.id,
      name: c.name,
      minutes: c.minutes,
      level: c.level as ClassType["level"],
      levelLabel: c.level_label,
      blurb: c.blurb,
    };
  });

  const teachers: Record<string, Teacher> = {};
  each("teachers", teacherRow, (t) => {
    teachers[t.id] = {
      id: t.id,
      name: t.name,
      role: t.role,
      bio: t.bio,
      ...(t.photo ? { photo: t.photo } : {}),
      initial: t.name.charAt(0).toUpperCase(),
      tone: t.tone,
    };
  });

  const slots: Slot[] = [];
  const seen = new Set<string>();
  each("schedule", slotRow, (s, row) => {
    if (!classTypes[s.type]) return warn("schedule", row, `unknown class type "${s.type}"`);
    if (!teachers[s.teacher]) return warn("schedule", row, `unknown teacher "${s.teacher}"`);
    const key = `${s.day} ${s.time} ${s.type}`;
    if (seen.has(key)) return warn("schedule", row, `duplicate of an earlier row (${key})`);
    seen.add(key);
    slots.push(s);
  });

  const exceptions: ScheduleException[] = [];
  for (const { row, rec } of records(tabs.exceptions)) {
    const r = exceptionRow.safeParse(rec);
    if (!r.success) {
      warn("exceptions", row, r.error.issues.map((i) => i.message).join("; "));
      continue;
    }
    const e: ScheduleException = { date: r.data.date };
    if (r.data.time) e.time = r.data.time;
    if (truthy(rec.cancelled)) e.cancelled = true;
    if (truthy(rec.closed)) e.closed = true;
    // No flag ticked: a date+time row means that class is cancelled, a bare date means closed all day.
    if (!e.cancelled && !e.closed) {
      if (e.time) e.cancelled = true;
      else e.closed = true;
    }
    exceptions.push(e);
  }

  const plans: Plan[] = [];
  each("pricing", planRow, (p) => {
    plans.push({
      name: p.name,
      price: p.price,
      per: p.per,
      features: p.features.split("|").map((f) => f.trim()).filter(Boolean),
      featured: truthy(p.featured),
      ...(p.tag ? { tag: p.tag } : {}),
    });
  });

  return { data: { studio, classTypes, teachers, slots, exceptions, plans }, warnings };
}
