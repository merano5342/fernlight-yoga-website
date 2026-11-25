import { describe, expect, test } from "vitest";
import { denverToday, expandSessions } from "@/lib/schedule/expand";
import { sampleData } from "@/lib/data/sample";
import type { SiteData } from "@/lib/schedule/types";

const early = new Date("2026-11-20T00:00:00Z");

describe("denverToday", () => {
  test("uses Denver date, not UTC", () => {
    // 2026-11-26 03:00 UTC is 8 PM on 11/25 in Denver
    expect(denverToday(new Date("2026-11-26T03:00:00Z"))).toBe("2026-11-25");
  });
});

describe("expandSessions", () => {
  test("expands Thursday 11/26 into its four classes in time order", () => {
    const s = expandSessions(sampleData, "2026-11-26", 1, early);
    expect(s).toHaveLength(4);
    expect(s[0].time).toBe("06:30");
    expect(s[0].type.id).toBe("gentle");
    expect(s[0].teacher.id).toBe("elena");
    expect(s[0].id).toBe("gentle-2026-11-26-0630");
    expect(s.map((x) => x.time)).toEqual(["06:30", "12:00", "17:30", "19:00"]);
  });

  test("covers the requested number of days", () => {
    const s = expandSessions(sampleData, "2026-11-25", 14, early);
    const days = new Set(s.map((x) => x.date));
    expect(days.size).toBe(14);
    expect([...days][13]).toBe("2026-12-08");
  });

  test("closed day has no classes", () => {
    const data: SiteData = { ...sampleData, exceptions: [{ date: "2026-11-26", closed: true }] };
    expect(expandSessions(data, "2026-11-26", 1, early)).toHaveLength(0);
  });

  test("cancelled class is removed", () => {
    const data: SiteData = { ...sampleData, exceptions: [{ date: "2026-11-26", time: "12:00", cancelled: true }] };
    const s = expandSessions(data, "2026-11-26", 1, early);
    expect(s).toHaveLength(3);
    expect(s.find((x) => x.time === "12:00")).toBeUndefined();
  });

  test("marks classes started using Denver time", () => {
    // 12:30 in Denver on 11/26 (MST, UTC-7) is 19:30 UTC
    const now = new Date("2026-11-26T19:30:00Z");
    const s = expandSessions(sampleData, "2026-11-26", 1, now);
    expect(s.map((x) => x.started)).toEqual([true, true, false, false]);
  });

  test("handles the DST change on 2026-11-01", () => {
    const s = expandSessions(sampleData, "2026-11-01", 1, early);
    expect(s[0].time).toBe("08:30");
    expect(s[0].startsAt.toISOString()).toBe("2026-11-01T15:30:00.000Z");
  });

  test("skips slots whose type or teacher is unknown", () => {
    const data: SiteData = {
      ...sampleData,
      slots: [...sampleData.slots, { day: "thu", time: "20:00", type: "ghost", teacher: "maya" }],
    };
    expect(expandSessions(data, "2026-11-26", 1, early)).toHaveLength(4);
  });

  test("near Denver midnight (already the next afternoon in Taipei) nothing tomorrow has started", () => {
    // 2026-11-26 06:30 UTC = 11/25 23:30 in Denver = 11/26 14:30 in Taipei
    const now = new Date("2026-11-26T06:30:00Z");
    expect(denverToday(now)).toBe("2026-11-25");
    const thu = expandSessions(sampleData, "2026-11-26", 1, now);
    expect(thu.every((s) => !s.started)).toBe(true);
  });
});
