/** Regenerates sheet-template/*.csv and sheet-template/fernlight-sheet.xlsx from lib/data/sample.ts. Run: pnpm sheet:template */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import ExcelJS from "exceljs";
import { sampleData } from "../lib/data/sample";
import { HEADERS, siteDataToTabs, toCsv } from "../lib/sheets/serialize";

const dir = join(process.cwd(), "sheet-template");
mkdirSync(dir, { recursive: true });
const tabs = { ...siteDataToTabs(sampleData), bookings: [[...HEADERS.bookings]] };

for (const [name, rows] of Object.entries(tabs)) writeFileSync(join(dir, `${name}.csv`), toCsv(rows));

// One workbook with every tab, for File → Import → "Replace spreadsheet" in Google Sheets.
const book = new ExcelJS.Workbook();
for (const [name, rows] of Object.entries(tabs)) {
  const sheet = book.addWorksheet(name, { views: [{ state: "frozen", ySplit: 1 }] });
  for (const row of rows) sheet.addRow(row);
  sheet.getRow(1).font = { bold: true };
  // keep times like 06:30 and dates as text so Sheets doesn't turn them into numbers
  sheet.eachRow((r) => r.eachCell((c) => (c.numFmt = "@")));
  sheet.columns.forEach((col, i) => {
    const longest = Math.max(...rows.map((r) => (r[i] ?? "").length));
    col.width = Math.min(Math.max(longest + 2, 10), 60);
  });
}
book.xlsx
  .writeFile(join(dir, "fernlight-sheet.xlsx"))
  .then(() => console.log(`wrote ${Object.keys(tabs).length} CSV files and fernlight-sheet.xlsx to ${dir}`));
