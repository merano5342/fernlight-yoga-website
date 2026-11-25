import { describe, expect, test } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parseSiteData, SITE_TABS } from "@/lib/sheets/parse";
import { siteDataToTabs, toCsv } from "@/lib/sheets/serialize";
import { sampleData } from "@/lib/data/sample";

const clone = () => structuredClone(siteDataToTabs(sampleData));

describe("parseSiteData", () => {
  test("round-trips the sample data", () => {
    const { data, warnings } = parseSiteData(clone());
    expect(warnings).toEqual([]);
    expect(data).toEqual(sampleData);
  });

  test("sheet-template CSV files match the sample data", () => {
    const tabs = siteDataToTabs(sampleData);
    for (const name of [...SITE_TABS, "bookings"] as const) {
      const file = readFileSync(join(process.cwd(), "sheet-template", `${name}.csv`), "utf8");
      const expected = name === "bookings" ? toCsv([BOOKING_HEADER]) : toCsv(tabs[name]);
      expect(file, name).toBe(expected);
    }
  });

  test("skips a schedule row with a malformed time and warns", () => {
    const tabs = clone();
    tabs.schedule.push(["mon", "6:30am", "vinyasa", "maya"]);
    const { data, warnings } = parseSiteData(tabs);
    expect(data.slots).toHaveLength(sampleData.slots.length);
    expect(warnings).toHaveLength(1);
  });

  test("skips a duplicated schedule row and warns", () => {
    const tabs = clone();
    tabs.schedule.push([...tabs.schedule[1]]);
    const { data, warnings } = parseSiteData(tabs);
    expect(data.slots).toHaveLength(sampleData.slots.length);
    expect(warnings).toEqual([expect.stringMatching(/duplicate/)]);
  });

  test("skips a schedule row pointing at an unknown class type", () => {
    const tabs = clone();
    tabs.schedule.push(["mon", "20:00", "ghost", "maya"]);
    const { data, warnings } = parseSiteData(tabs);
    expect(data.slots).toHaveLength(sampleData.slots.length);
    expect(warnings).toHaveLength(1);
  });

  test("skips a class type with level 7 and the slots that use it", () => {
    const tabs = clone();
    const row = tabs.class_types.find((r) => r[0] === "power")!;
    row[3] = "7";
    const { data } = parseSiteData(tabs);
    expect(data.classTypes.power).toBeUndefined();
    expect(data.slots.some((s) => s.type === "power")).toBe(false);
  });

  test("throws when studio capacity is missing", () => {
    const tabs = clone();
    tabs.studio = tabs.studio.filter((r) => r[0] !== "capacity");
    expect(() => parseSiteData(tabs)).toThrow(/capacity/);
  });

  test("tolerates header case and extra spaces", () => {
    const tabs = clone();
    tabs.schedule[0] = tabs.schedule[0].map((h) => ` ${h.toUpperCase()} `);
    tabs.schedule[1] = tabs.schedule[1].map((v) => ` ${v} `);
    const { data, warnings } = parseSiteData(tabs);
    expect(warnings).toEqual([]);
    expect(data.slots).toEqual(sampleData.slots);
  });

  test("ignores fully blank rows", () => {
    const tabs = clone();
    tabs.schedule.push(["", "", "", ""]);
    tabs.schedule.push([]);
    const { warnings } = parseSiteData(tabs);
    expect(warnings).toEqual([]);
  });

  test("reads exceptions with yes/true flags", () => {
    const tabs = clone();
    tabs.exceptions.push(["2026-12-25", "", "", "TRUE"]);
    tabs.exceptions.push(["2026-11-26", "12:00", "yes", ""]);
    const { data } = parseSiteData(tabs);
    expect(data.exceptions).toEqual([
      { date: "2026-12-25", closed: true },
      { date: "2026-11-26", time: "12:00", cancelled: true },
    ]);
  });
});

const BOOKING_HEADER = ["timestamp", "class_id", "date", "time", "class", "teacher", "name", "email", "status"];
