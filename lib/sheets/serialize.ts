import type { SiteData } from "@/lib/schedule/types";

export type Tabs = Record<string, string[][]>;

export const HEADERS = {
  studio: ["key", "value"],
  class_types: ["id", "name", "minutes", "level", "level_label", "blurb"],
  teachers: ["id", "name", "role", "bio", "photo", "tone"],
  schedule: ["day", "time", "type", "teacher"],
  exceptions: ["date", "time", "cancelled", "closed"],
  pricing: ["name", "price", "per", "features", "featured", "tag"],
  bookings: ["timestamp", "class_id", "date", "time", "class", "teacher", "name", "email", "status"],
} as const;

/** Turns site data into sheet rows (header row first). Used to generate sheet-template/. */
export function siteDataToTabs(d: SiteData): Tabs {
  const s = d.studio;
  return {
    studio: [
      [...HEADERS.studio],
      ["name", s.name],
      ["tagline", s.tagline],
      ["street", s.street],
      ["city", s.city],
      ["region", s.region],
      ["postal_code", s.postalCode],
      ["phone", s.phone],
      ["email", s.email],
      ["hours", s.hours.map((h) => `${h.label}=${h.value}`).join("|")],
      ["map_embed_url", s.mapEmbedUrl],
      ["map_link", s.mapLink],
      ["capacity", String(s.capacity)],
    ],
    class_types: [
      [...HEADERS.class_types],
      ...Object.values(d.classTypes).map((c) => [c.id, c.name, String(c.minutes), String(c.level), c.levelLabel, c.blurb]),
    ],
    teachers: [
      [...HEADERS.teachers],
      ...Object.values(d.teachers).map((t) => [t.id, t.name, t.role, t.bio, t.photo ?? "", t.tone]),
    ],
    schedule: [[...HEADERS.schedule], ...d.slots.map((x) => [x.day, x.time, x.type, x.teacher])],
    exceptions: [
      [...HEADERS.exceptions],
      ...d.exceptions.map((e) => [e.date, e.time ?? "", e.cancelled ? "TRUE" : "", e.closed ? "TRUE" : ""]),
    ],
    pricing: [
      [...HEADERS.pricing],
      ...d.plans.map((p) => [p.name, p.price, p.per, p.features.join("|"), p.featured ? "TRUE" : "FALSE", p.tag ?? ""]),
    ],
  };
}

export function toCsv(rows: string[][]): string {
  const cell = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  return rows.map((r) => r.map(cell).join(",")).join("\n") + "\n";
}
