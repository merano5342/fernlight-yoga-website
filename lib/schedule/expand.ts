import { formatInTimeZone, fromZonedTime } from "date-fns-tz";
import { buildClassId } from "./class-id";
import type { DayKey, Session, SiteData } from "./types";

export const STUDIO_TZ = "America/Denver";

const DAY_KEYS: DayKey[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

/** Today's date in the studio's timezone, as yyyy-mm-dd. */
export function denverToday(now: Date): string {
  return formatInTimeZone(now, STUDIO_TZ, "yyyy-MM-dd");
}

/** Adds whole days to a yyyy-mm-dd string without touching local time zones. */
export function addDays(date: string, days: number): string {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

export function dayKeyOf(date: string): DayKey {
  const [y, m, d] = date.split("-").map(Number);
  return DAY_KEYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
}

/** Whole days from a to b (yyyy-mm-dd strings). */
export function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);
}

/** The Monday on or before a yyyy-mm-dd date (weeks run Monday–Sunday). */
export function mondayOf(date: string): string {
  const offset = (DAY_KEYS.indexOf(dayKeyOf(date)) + 6) % 7;
  return addDays(date, -offset);
}

/** Studio-local wall-clock time → absolute instant. */
export function studioInstant(date: string, time: string): Date {
  return fromZonedTime(`${date}T${time}:00`, STUDIO_TZ);
}

export function expandSessions(data: SiteData, from: string, days: number, now: Date): Session[] {
  const out: Session[] = [];
  for (let i = 0; i < days; i++) {
    const date = addDays(from, i);
    const exceptions = data.exceptions.filter((e) => e.date === date);
    if (exceptions.some((e) => e.closed && !e.time)) continue;
    const key = dayKeyOf(date);
    const daySlots = data.slots
      .filter((s) => s.day === key)
      .filter((s) => !exceptions.some((e) => e.time === s.time && (e.cancelled || e.closed)))
      .sort((a, b) => a.time.localeCompare(b.time));
    for (const slot of daySlots) {
      const type = data.classTypes[slot.type];
      const teacher = data.teachers[slot.teacher];
      if (!type || !teacher) continue;
      const startsAt = studioInstant(date, slot.time);
      out.push({
        id: buildClassId(type.id, date, slot.time),
        date,
        time: slot.time,
        startsAt,
        type,
        teacher,
        started: startsAt.getTime() <= now.getTime(),
      });
    }
  }
  return out;
}

/** Bookable window: today plus 13 days (design doc §12.6). */
export const BOOKING_DAYS = 14;
