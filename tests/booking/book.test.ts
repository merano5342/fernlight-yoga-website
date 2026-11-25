import { describe, expect, test } from "vitest";
import { bookClass, countSpots, createRateLimiter, type BookingRecord } from "@/lib/booking/book";
import { MemoryStore } from "@/lib/booking/memory-store";
import { sampleData } from "@/lib/data/sample";

// Wed 2026-11-25, 12:30 in Denver
const now = new Date("2026-11-25T19:30:00Z");
const classId = "yin-2026-11-26-1900";
const input = { classId, name: "Priya S.", email: "priya@x.com", company: "" };

const booked = (n: number, id = classId): Omit<BookingRecord, "row">[] =>
  Array.from({ length: n }, (_, i) => ({
    classId: id,
    email: `p${i}@x.com`,
    status: "booked" as const,
    timestamp: `2026-11-20T00:00:${String(i).padStart(2, "0")}.000Z`,
  }));

describe("bookClass", () => {
  test("books a valid class", async () => {
    const store = new MemoryStore();
    const r = await bookClass(input, { store, data: sampleData, now });
    expect(r).toEqual({
      ok: true,
      session: { id: classId, date: "2026-11-26", time: "19:00", className: "Yin & Restore", teacher: "Maya Fern" },
    });
    const rows = await store.list(classId);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ email: "priya@x.com", status: "booked" });
    expect(store.appended[0]).toMatchObject({ name: "Priya S.", date: "2026-11-26", time: "19:00", className: "Yin & Restore", teacher: "Maya Fern" });
  });

  test("rejects invalid input", async () => {
    const r = await bookClass({ ...input, email: "nope" }, { store: new MemoryStore(), data: sampleData, now });
    expect(r).toEqual({ ok: false, reason: "invalid" });
  });

  test("pretends success for a filled honeypot but writes nothing", async () => {
    const store = new MemoryStore();
    const r = await bookClass({ ...input, company: "Acme" }, { store, data: sampleData, now });
    expect(r.ok).toBe(true);
    expect(await store.list()).toHaveLength(0);
  });

  test("unknown class is not_found", async () => {
    const r = await bookClass({ ...input, classId: "yin-2026-11-26-0500" }, { store: new MemoryStore(), data: sampleData, now });
    expect(r).toEqual({ ok: false, reason: "not_found" });
  });

  test("closed day and cancelled class are not_found", async () => {
    const closed = { ...sampleData, exceptions: [{ date: "2026-11-26", closed: true }] };
    expect(await bookClass(input, { store: new MemoryStore(), data: closed, now })).toEqual({ ok: false, reason: "not_found" });
    const cancelled = { ...sampleData, exceptions: [{ date: "2026-11-26", time: "19:00", cancelled: true }] };
    expect(await bookClass(input, { store: new MemoryStore(), data: cancelled, now })).toEqual({ ok: false, reason: "not_found" });
  });

  test("class beyond the 14-day window is not_found", async () => {
    const r = await bookClass({ ...input, classId: "yin-2026-12-10-1900" }, { store: new MemoryStore(), data: sampleData, now });
    expect(r).toEqual({ ok: false, reason: "not_found" });
  });

  test("class that started is started", async () => {
    const r = await bookClass({ ...input, classId: "beginner-2026-11-25-1200" }, { store: new MemoryStore(), data: sampleData, now });
    expect(r).toEqual({ ok: false, reason: "started" });
  });

  test("full class is full; cancelled and waitlist rows do not count", async () => {
    const full = new MemoryStore(booked(12));
    expect(await bookClass(input, { store: full, data: sampleData, now })).toEqual({ ok: false, reason: "full" });

    const rows = booked(12);
    rows[0].status = "cancelled";
    rows[1].status = "waitlist";
    const open = new MemoryStore(rows);
    expect((await bookClass(input, { store: open, data: sampleData, now })).ok).toBe(true);
  });

  test("same email (case and spaces ignored) on the same class is duplicate", async () => {
    const store = new MemoryStore([{ classId, email: "Priya@X.com ", status: "booked", timestamp: "2026-11-20T00:00:00.000Z" }]);
    const r = await bookClass({ ...input, email: "priya@x.com" }, { store, data: sampleData, now });
    expect(r).toEqual({ ok: false, reason: "duplicate" });
  });

  test("a cancelled booking does not block booking again", async () => {
    const store = new MemoryStore([{ classId, email: "priya@x.com", status: "cancelled", timestamp: "2026-11-20T00:00:00.000Z" }]);
    expect((await bookClass(input, { store, data: sampleData, now })).ok).toBe(true);
  });

  test("losing a race for the last spot marks our row waitlist and returns full", async () => {
    const store = new MemoryStore(booked(11));
    // someone else's booking lands between our check and our append, with an earlier timestamp
    store.beforeAppend = () => store.seed({ classId, email: "racer@x.com", status: "booked", timestamp: "2026-11-25T19:29:59.000Z" });
    const r = await bookClass(input, { store, data: sampleData, now });
    expect(r).toEqual({ ok: false, reason: "full" });
    const mine = (await store.list(classId)).find((x) => x.email === "priya@x.com")!;
    expect(mine.status).toBe("waitlist");
    expect((await store.list(classId)).filter((x) => x.status === "booked")).toHaveLength(12);
  });

  test("race decided by write order, not request time: a rival that wrote first keeps the spot", async () => {
    const store = new MemoryStore(booked(11));
    // rival started later (later timestamp) but its row landed before ours
    store.beforeAppend = () => store.seed({ classId, email: "racer@x.com", status: "booked", timestamp: "2026-11-25T19:30:05.000Z" });
    const r = await bookClass(input, { store, data: sampleData, now });
    expect(r).toEqual({ ok: false, reason: "full" });
    const rows = await store.list(classId);
    expect(rows.find((x) => x.email === "priya@x.com")!.status).toBe("waitlist");
    expect(rows.find((x) => x.email === "racer@x.com")!.status).toBe("booked");
  });

  test("two tabs submitting the same email at once end with a single booking", async () => {
    const store = new MemoryStore();
    store.beforeAppend = () => store.seed({ classId, email: "priya@x.com", status: "booked", timestamp: "2026-11-25T19:30:00.000Z" });
    const r = await bookClass(input, { store, data: sampleData, now });
    expect(r).toEqual({ ok: false, reason: "duplicate" });
    const mine = (await store.list(classId)).filter((x) => x.status === "booked");
    expect(mine).toHaveLength(1);
  });

  test("store failure is error", async () => {
    const store = new MemoryStore();
    store.list = async () => {
      throw new Error("sheet down");
    };
    expect(await bookClass(input, { store, data: sampleData, now })).toEqual({ ok: false, reason: "error" });
  });
});

describe("countSpots", () => {
  test("capacity minus booked, never below zero", () => {
    const rows: BookingRecord[] = [
      ...booked(3, "a").map((r, i) => ({ ...r, row: i + 2 })),
      ...booked(14, "b").map((r, i) => ({ ...r, row: i + 10 })),
      { row: 40, classId: "a", email: "c@x.com", status: "cancelled", timestamp: "" },
    ];
    expect(countSpots(rows, 12)).toEqual({ a: 9, b: 0 });
  });
});

describe("createRateLimiter", () => {
  test("allows 5 per minute per key, then blocks until the window passes", () => {
    const limit = createRateLimiter(5, 60_000);
    for (let i = 0; i < 5; i++) expect(limit("1.2.3.4", 1000 + i)).toBe(true);
    expect(limit("1.2.3.4", 1010)).toBe(false);
    expect(limit("5.6.7.8", 1010)).toBe(true);
    expect(limit("1.2.3.4", 61_001)).toBe(true);
  });

  test("forgets keys whose window has passed", () => {
    const limit = createRateLimiter(5, 60_000);
    limit("a", 0);
    limit("b", 0);
    limit("c", 70_000);
    expect(limit.size()).toBe(1);
  });
});
