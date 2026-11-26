import { describe, expect, test } from "vitest";
import { ensureSheetStructure, type SheetAdmin } from "@/lib/sheets/ensure-structure";
import { HEADERS, siteDataToTabs } from "@/lib/sheets/serialize";
import { parseSiteData } from "@/lib/sheets/parse";
import { sampleData } from "@/lib/data/sample";

/** In-memory spreadsheet that records what the setup did. */
function fakeSheet(initial: Record<string, string[][]>) {
  const tabs: Record<string, string[][]> = structuredClone(initial);
  const admin: SheetAdmin = {
    listTabs: async () => Object.keys(tabs),
    addTabs: async (names) => {
      for (const n of names) tabs[n] = [];
    },
    readFirstRow: async (tab) => tabs[tab][0] ?? [],
    isEmpty: async (tab) => tabs[tab].every((r) => r.every((c) => c.trim() === "")),
    writeRows: async (tab, rows) => {
      tabs[tab] = rows.map((r) => [...r]);
    },
    insertHeaderRow: async (tab, header) => {
      tabs[tab].unshift([...header]);
    },
  };
  return { tabs, admin };
}

describe("ensureSheetStructure", () => {
  test("a blank spreadsheet gets all seven tabs with headers and sample content", async () => {
    const { tabs, admin } = fakeSheet({ Sheet1: [] });
    const actions = await ensureSheetStructure(admin);
    for (const name of Object.keys(HEADERS)) expect(tabs[name], name).toBeDefined();
    expect(tabs.bookings).toEqual([[...HEADERS.bookings]]);
    expect(parseSiteData(tabs).data).toEqual(sampleData);
    expect(actions).toContain('created tab "schedule" with headers and sample rows');
  });

  test("an empty existing tab is filled with headers and sample rows", async () => {
    const full = siteDataToTabs(sampleData);
    const { tabs, admin } = fakeSheet({ ...full, schedule: [], bookings: [[...HEADERS.bookings]] });
    await ensureSheetStructure(admin);
    expect(tabs.schedule[0]).toEqual([...HEADERS.schedule]);
    expect(tabs.schedule).toHaveLength(sampleData.slots.length + 1);
  });

  test("a tab whose first row is data gets a header row inserted above it, data kept", async () => {
    const full = siteDataToTabs(sampleData);
    const dataOnly = full.schedule.slice(1);
    const { tabs, admin } = fakeSheet({ ...full, schedule: dataOnly, bookings: [[...HEADERS.bookings]] });
    const actions = await ensureSheetStructure(admin);
    expect(tabs.schedule[0]).toEqual([...HEADERS.schedule]);
    expect(tabs.schedule.slice(1)).toEqual(dataOnly);
    expect(actions).toEqual(['inserted header row in "schedule"']);
  });

  test("headers in a different case or with spaces are accepted as they are", async () => {
    const full = siteDataToTabs(sampleData);
    full.schedule[0] = full.schedule[0].map((h) => ` ${h.toUpperCase()} `);
    const { admin } = fakeSheet({ ...full, bookings: [[...HEADERS.bookings]] });
    expect(await ensureSheetStructure(admin)).toEqual([]);
  });

  test("a correct spreadsheet is left untouched", async () => {
    const { tabs, admin } = fakeSheet({ ...siteDataToTabs(sampleData), bookings: [[...HEADERS.bookings]] });
    const before = structuredClone(tabs);
    expect(await ensureSheetStructure(admin)).toEqual([]);
    expect(tabs).toEqual(before);
  });

  test("a bookings tab with existing rows but no header gets the header inserted", async () => {
    const row = ["2026-11-25T19:30:00.000Z", "yin-2026-11-26-1900", "2026-11-26", "19:00", "Yin & Restore", "Maya Fern", "P", "p@x.com", "booked"];
    const { tabs, admin } = fakeSheet({ ...siteDataToTabs(sampleData), bookings: [row] });
    await ensureSheetStructure(admin);
    expect(tabs.bookings).toEqual([[...HEADERS.bookings], row]);
  });
});
