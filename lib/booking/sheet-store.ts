import "server-only";
import { appendRow, readRange, updateCell } from "@/lib/sheets/client";
import type { BookingRecord, BookingStatus, BookingStore, NewBooking } from "./book";

const TAB = "bookings";
const STATUSES: BookingStatus[] = ["booked", "waitlist", "cancelled"];

/** Columns: A timestamp · B class_id · C date · D time · E class · F teacher · G name · H email · I status */
export class SheetStore implements BookingStore {
  async list(classId?: string): Promise<BookingRecord[]> {
    const rows = await readRange(`'${TAB}'!A2:I`);
    return rows
      .map((r, i) => {
        const status = (r[8] ?? "").trim().toLowerCase() as BookingStatus;
        return {
          row: i + 2,
          timestamp: r[0] ?? "",
          classId: (r[1] ?? "").trim(),
          email: r[7] ?? "",
          // Anything the studio types that we don't recognise is treated as not taking a spot.
          status: STATUSES.includes(status) ? status : "cancelled",
        };
      })
      .filter((r) => r.classId && (!classId || r.classId === classId));
  }

  async append(r: NewBooking): Promise<void> {
    await appendRow(TAB, [r.timestamp, r.classId, r.date, r.time, r.className, r.teacher, r.name, r.email, r.status]);
  }

  async setStatus(record: BookingRecord, status: BookingStatus): Promise<void> {
    const same = (r: string[] | undefined) =>
      !!r && r[0] === record.timestamp && (r[1] ?? "").trim() === record.classId && r[7] === record.email;
    // The studio may have sorted or edited the tab since we read it: check the row, otherwise find it again.
    const [current] = await readRange(`'${TAB}'!A${record.row}:I${record.row}`);
    let row = same(current) ? record.row : -1;
    if (row < 0) {
      const all = await readRange(`'${TAB}'!A2:I`);
      const i = all.findIndex(same);
      if (i < 0) return;
      row = i + 2;
    }
    await updateCell(TAB, `I${row}`, status);
  }
}
