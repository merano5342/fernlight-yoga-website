export const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const DOW_FULL = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const MON_FULL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function formatTime(time: string): { time: string; ampm: "am" | "pm" } {
  const h = Number(time.slice(0, 2));
  return { time: `${h % 12 || 12}:${time.slice(3, 5)}`, ampm: h < 12 ? "am" : "pm" };
}

/** Calendar parts of a yyyy-mm-dd string, computed in UTC so the result never drifts. */
export function dateParts(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return { year: y, month: m - 1, day: d, dow };
}

export function formatDateLong(date: string): string {
  const p = dateParts(date);
  return `${DOW_FULL[p.dow]}, ${MON_FULL[p.month]} ${p.day}`;
}

export function formatDateShort(date: string): string {
  const p = dateParts(date);
  return `${MON[p.month]} ${p.day}`;
}
