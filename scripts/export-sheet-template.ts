/** Regenerates sheet-template/*.csv from lib/data/sample.ts. Run: pnpm sheet:template */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { sampleData } from "../lib/data/sample";
import { HEADERS, siteDataToTabs, toCsv } from "../lib/sheets/serialize";

const dir = join(process.cwd(), "sheet-template");
mkdirSync(dir, { recursive: true });
const tabs = { ...siteDataToTabs(sampleData), bookings: [[...HEADERS.bookings]] };
for (const [name, rows] of Object.entries(tabs)) writeFileSync(join(dir, `${name}.csv`), toCsv(rows));
console.log(`wrote ${Object.keys(tabs).length} files to ${dir}`);
