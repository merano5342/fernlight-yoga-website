import { beforeEach, describe, expect, test, vi } from "vitest";

const sheet: string[][] = [];
vi.mock("@/lib/sheets/client", () => ({
  readRange: vi.fn(async (range: string) => {
    const m = /!A(\d+):I(\d+)?$/.exec(range);
    const from = m ? Number(m[1]) : 2;
    const to = m && m[2] ? Number(m[2]) : sheet.length + 1;
    return sheet.slice(from - 2, to - 1);
  }),
  appendRow: vi.fn(async (_tab: string, row: string[]) => void sheet.push(row)),
  updateCell: vi.fn(async (_tab: string, a1: string, value: string) => {
    const row = Number(a1.slice(1));
    sheet[row - 2][8] = value;
  }),
}));

import { SheetStore } from "@/lib/booking/sheet-store";

const row = (ts: string, email: string, status = "booked") => [ts, "yin-2026-11-26-1900", "2026-11-26", "19:00", "Yin & Restore", "Maya Fern", "X", email, status];

describe("SheetStore.setStatus", () => {
  beforeEach(() => {
    sheet.length = 0;
    sheet.push(row("t1", "a@x.com"), row("t2", "b@x.com"));
  });

  test("updates the row when it still holds the same booking", async () => {
    const store = new SheetStore();
    const [, b] = await store.list();
    await store.setStatus(b, "waitlist");
    expect(sheet[1][8]).toBe("waitlist");
    expect(sheet[0][8]).toBe("booked");
  });

  test("finds the booking again if the studio sorted the tab in between", async () => {
    const store = new SheetStore();
    const [, b] = await store.list();
    sheet.reverse(); // b is now on row 2, a on row 3
    await store.setStatus(b, "waitlist");
    expect(sheet.find((r) => r[7] === "b@x.com")![8]).toBe("waitlist");
    expect(sheet.find((r) => r[7] === "a@x.com")![8]).toBe("booked");
  });
});
