const ID_RE = /^([a-z0-9]+(?:-[a-z0-9]+)*?)-(\d{4})-(\d{2})-(\d{2})-(\d{2})(\d{2})$/;

/** Builds `{type}-{yyyy-mm-dd}-{hhmm}`, e.g. `vinyasa-2026-11-26-1200`. */
export function buildClassId(type: string, date: string, time: string): string {
  return `${type}-${date}-${time.replace(":", "")}`;
}

export function isValidDate(date: string): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
}

export function isValidTime(time: string): boolean {
  const m = /^(\d{2}):(\d{2})$/.exec(time);
  return !!m && Number(m[1]) < 24 && Number(m[2]) < 60;
}

export function parseClassId(id: string): { type: string; date: string; time: string } | null {
  const m = ID_RE.exec(id);
  if (!m) return null;
  const date = `${m[2]}-${m[3]}-${m[4]}`;
  const time = `${m[5]}:${m[6]}`;
  if (!isValidDate(date) || !isValidTime(time)) return null;
  return { type: m[1], date, time };
}
