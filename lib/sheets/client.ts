import "server-only";
import { google, type sheets_v4 } from "googleapis";
import type { Tabs } from "./serialize";

export function hasSheetConfig(): boolean {
  return Boolean(
    process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL && process.env.GOOGLE_PRIVATE_KEY && process.env.GOOGLE_SHEET_ID,
  );
}

let client: sheets_v4.Sheets | null = null;

function sheets(): sheets_v4.Sheets {
  if (client) return client;
  const auth = new google.auth.JWT({
    email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    key: (process.env.GOOGLE_PRIVATE_KEY ?? "").replace(/\\n/g, "\n"),
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
  client = google.sheets({ version: "v4", auth });
  return client;
}

const spreadsheetId = () => process.env.GOOGLE_SHEET_ID!;

/** Reads several whole tabs in one request. */
export async function readTabs(names: string[]): Promise<Tabs> {
  const res = await sheets().spreadsheets.values.batchGet({
    spreadsheetId: spreadsheetId(),
    ranges: names.map((n) => `'${n}'`),
    valueRenderOption: "FORMATTED_VALUE",
  });
  const out: Tabs = {};
  (res.data.valueRanges ?? []).forEach((vr, i) => {
    out[names[i]] = (vr.values ?? []).map((r) => r.map((c) => String(c ?? "")));
  });
  return out;
}

export async function readRange(range: string): Promise<string[][]> {
  const res = await sheets().spreadsheets.values.get({ spreadsheetId: spreadsheetId(), range });
  return (res.data.values ?? []).map((r) => r.map((c) => String(c ?? "")));
}

export async function appendRow(tab: string, row: string[]): Promise<void> {
  await sheets().spreadsheets.values.append({
    spreadsheetId: spreadsheetId(),
    range: `'${tab}'!A1`,
    valueInputOption: "RAW",
    insertDataOption: "INSERT_ROWS",
    requestBody: { values: [row] },
  });
}

export async function updateCell(tab: string, a1: string, value: string): Promise<void> {
  await sheets().spreadsheets.values.update({
    spreadsheetId: spreadsheetId(),
    range: `'${tab}'!${a1}`,
    valueInputOption: "RAW",
    requestBody: { values: [[value]] },
  });
}
