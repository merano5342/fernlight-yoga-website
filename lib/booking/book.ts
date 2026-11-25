import { bookingInputSchema, type BookResult } from "./schema";
import { parseClassId } from "@/lib/schedule/class-id";
import { BOOKING_DAYS, denverToday, expandSessions } from "@/lib/schedule/expand";
import type { SiteData } from "@/lib/schedule/types";

export type BookingStatus = "booked" | "waitlist" | "cancelled";

export type BookingRecord = { row: number; classId: string; email: string; status: BookingStatus; timestamp: string };

export type NewBooking = Omit<BookingRecord, "row"> & {
  date: string;
  time: string;
  className: string;
  teacher: string;
  name: string;
};

export interface BookingStore {
  list(classId?: string): Promise<BookingRecord[]>;
  append(r: NewBooking): Promise<void>;
  /** Changes the status of this booking. Implementations must find the row again if it moved. */
  setStatus(record: BookingRecord, status: BookingStatus): Promise<void>;
}

const normEmail = (e: string) => e.trim().toLowerCase();
/** Rows are appended atomically, so row number is the true order of writes. */
const byRow = (a: BookingRecord, b: BookingRecord) => a.row - b.row;

export async function bookClass(
  input: unknown,
  deps: { store: BookingStore; data: SiteData; now: Date },
): Promise<BookResult> {
  const parsed = bookingInputSchema.safeParse(input);
  if (!parsed.success) {
    const honeypot = typeof input === "object" && input !== null && (input as { company?: unknown }).company;
    // Bots that fill the hidden field get a fake success and nothing is written.
    if (honeypot) return { ok: true, session: { id: "", date: "", time: "", className: "", teacher: "" } };
    return { ok: false, reason: "invalid" };
  }
  const { classId, name, email } = parsed.data;
  const { store, data, now } = deps;

  const parts = parseClassId(classId)!;
  const all = expandSessions(data, denverToday(now), BOOKING_DAYS, now);
  const session = all.find((s) => s.id === classId);
  if (!session || session.date !== parts.date) return { ok: false, reason: "not_found" };
  if (session.started) return { ok: false, reason: "started" };

  const capacity = data.studio.capacity;
  try {
    const existing = (await store.list(classId)).filter((r) => r.status === "booked");
    if (existing.some((r) => normEmail(r.email) === email)) return { ok: false, reason: "duplicate" };
    if (existing.length >= capacity) return { ok: false, reason: "full" };

    const timestamp = now.toISOString();
    await store.append({
      classId,
      email,
      status: "booked",
      timestamp,
      date: session.date,
      time: session.time,
      className: session.type.name,
      teacher: session.teacher.name,
      name,
    });

    // Re-count: if a simultaneous booking was written before ours and took the last spot, ours becomes waitlist.
    const after = (await store.list(classId)).filter((r) => r.status === "booked").sort(byRow);
    const mine = after.findLastIndex((r) => normEmail(r.email) === email && r.timestamp === timestamp);
    // Same email submitted twice at once (two tabs): the earlier row wins, ours is withdrawn.
    const first = after.findIndex((r) => normEmail(r.email) === email);
    if (mine >= 0 && first < mine) {
      await store.setStatus(after[mine], "cancelled");
      return { ok: false, reason: "duplicate" };
    }
    if (mine >= capacity) {
      await store.setStatus(after[mine], "waitlist");
      return { ok: false, reason: "full" };
    }

    return {
      ok: true,
      session: { id: classId, date: session.date, time: session.time, className: session.type.name, teacher: session.teacher.name },
    };
  } catch (err) {
    console.error("[booking] store failure", err);
    return { ok: false, reason: "error" };
  }
}

export function countSpots(records: BookingRecord[], capacity: number): Record<string, number> {
  const used: Record<string, number> = {};
  for (const r of records) if (r.status === "booked") used[r.classId] = (used[r.classId] ?? 0) + 1;
  return Object.fromEntries(Object.entries(used).map(([id, n]) => [id, Math.max(0, capacity - n)]));
}

/** Sliding-window limiter kept in memory (per server instance). Returns true when allowed. */
export function createRateLimiter(limit: number, windowMs: number) {
  const hits = new Map<string, number[]>();
  const allow = (key: string, at: number = Date.now()): boolean => {
    // Forget visitors whose window has passed so memory stays bounded.
    for (const [k, times] of hits) if (at - times[times.length - 1] >= windowMs) hits.delete(k);
    const recent = (hits.get(key) ?? []).filter((t) => at - t < windowMs);
    if (recent.length >= limit) {
      hits.set(key, recent);
      return false;
    }
    recent.push(at);
    hits.set(key, recent);
    return true;
  };
  return Object.assign(allow, { size: () => hits.size });
}
