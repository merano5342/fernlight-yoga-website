import { describe, expect, test } from "vitest";
import { buildClassId, parseClassId } from "@/lib/schedule/class-id";

describe("class ids", () => {
  test("builds {type}-{yyyy-mm-dd}-{hhmm}", () => {
    expect(buildClassId("vinyasa", "2026-11-26", "12:00")).toBe("vinyasa-2026-11-26-1200");
  });

  test("parses a valid id", () => {
    expect(parseClassId("yin-2026-11-28-1900")).toEqual({ type: "yin", date: "2026-11-28", time: "19:00" });
  });

  test("rejects garbage", () => {
    expect(parseClassId("nonsense")).toBeNull();
  });

  test("rejects impossible dates and times", () => {
    expect(parseClassId("yin-2026-13-40-1900")).toBeNull();
    expect(parseClassId("yin-2026-02-30-1900")).toBeNull();
    expect(parseClassId("yin-2026-11-28-2575")).toBeNull();
  });

  test("round-trips", () => {
    const id = buildClassId("power", "2026-12-01", "06:30");
    expect(parseClassId(id)).toEqual({ type: "power", date: "2026-12-01", time: "06:30" });
  });
});
