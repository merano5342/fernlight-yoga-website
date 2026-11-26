import { sampleData } from "@/lib/data/sample";
import { HEADERS, siteDataToTabs } from "./serialize";

/** The few spreadsheet operations the setup needs (real one in client.ts, fake one in tests). */
export interface SheetAdmin {
  listTabs(): Promise<string[]>;
  addTabs(names: string[]): Promise<void>;
  readFirstRow(tab: string): Promise<string[]>;
  isEmpty(tab: string): Promise<boolean>;
  writeRows(tab: string, rows: string[][]): Promise<void>;
  insertHeaderRow(tab: string, header: readonly string[]): Promise<void>;
}

type TabName = keyof typeof HEADERS;
const norm = (s: string) => s.trim().toLowerCase();

/** Header plus sample rows for a brand-new tab, so the site works straight away. */
function starterRows(tab: TabName): string[][] {
  if (tab === "bookings") return [[...HEADERS.bookings]];
  return siteDataToTabs(sampleData)[tab];
}

/**
 * Makes sure every tab the site needs exists and starts with its header row.
 * - missing tab → created with headers and sample rows
 * - empty tab → filled with headers and sample rows
 * - first row is data (no header names in it) → a header row is inserted above, data kept
 * - headers present (any case/spacing) → left alone
 * Returns a human-readable list of what it changed or could not fix.
 */
export async function ensureSheetStructure(admin: SheetAdmin): Promise<string[]> {
  const actions: string[] = [];
  const existing = new Set((await admin.listTabs()).map((t) => t));
  const tabs = Object.keys(HEADERS) as TabName[];

  const missing = tabs.filter((t) => !existing.has(t));
  if (missing.length) await admin.addTabs(missing);
  for (const tab of missing) {
    await admin.writeRows(tab, starterRows(tab));
    actions.push(`created tab "${tab}" with headers${tab === "bookings" ? "" : " and sample rows"}`);
  }

  for (const tab of tabs.filter((t) => existing.has(t))) {
    const expected = HEADERS[tab];
    if (await admin.isEmpty(tab)) {
      await admin.writeRows(tab, starterRows(tab));
      actions.push(`filled empty tab "${tab}" with headers${tab === "bookings" ? "" : " and sample rows"}`);
      continue;
    }
    const first = (await admin.readFirstRow(tab)).map(norm);
    const found = expected.filter((h) => first.includes(h));
    if (found.length === expected.length) {
      // bookings is read by column position, so its order matters
      if (tab === "bookings" && expected.some((h, i) => first[i] !== h)) {
        actions.push(`WARNING: "bookings" columns are not in the expected order (${expected.join(", ")})`);
      }
      continue;
    }
    if (found.length === 0) {
      await admin.insertHeaderRow(tab, expected);
      actions.push(`inserted header row in "${tab}"`);
      continue;
    }
    actions.push(`WARNING: "${tab}" is missing column(s): ${expected.filter((h) => !first.includes(h)).join(", ")}`);
  }
  return actions;
}
