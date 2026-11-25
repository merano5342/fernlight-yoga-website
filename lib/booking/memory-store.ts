import type { BookingRecord, BookingStatus, BookingStore, NewBooking } from "./book";

/** In-memory BookingStore: used in tests and in local dev when no Google Sheet is configured. */
export class MemoryStore implements BookingStore {
  private rows: BookingRecord[] = [];
  readonly appended: NewBooking[] = [];
  /** Test hook: runs right before our row is appended (simulates a concurrent writer). */
  beforeAppend?: () => void;

  constructor(seed: Omit<BookingRecord, "row">[] = []) {
    for (const r of seed) this.seed(r);
  }

  seed(r: Omit<BookingRecord, "row">) {
    this.rows.push({ ...r, row: this.rows.length + 2 });
  }

  async list(classId?: string): Promise<BookingRecord[]> {
    return this.rows.filter((r) => !classId || r.classId === classId).map((r) => ({ ...r }));
  }

  async append(r: NewBooking): Promise<void> {
    this.beforeAppend?.();
    this.appended.push(r);
    this.seed({ classId: r.classId, email: r.email, status: r.status, timestamp: r.timestamp });
  }

  async setStatus(record: BookingRecord, status: BookingStatus): Promise<void> {
    const r = this.rows.find((x) => x.row === record.row);
    if (r) r.status = status;
  }
}
