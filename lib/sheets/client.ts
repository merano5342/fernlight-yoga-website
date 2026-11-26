import "server-only";
import { google, type sheets_v4 } from "googleapis";
import { ensureSheetStructure, type SheetAdmin } from "./ensure-structure";
import { normalizePrivateKey } from "./private-key";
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
    key: normalizePrivateKey(process.env.GOOGLE_PRIVATE_KEY ?? ""),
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

/** Real SheetAdmin backed by the Sheets API. Reads the top of every tab once, then works from that. */
function createSheetAdmin(): SheetAdmin {
  let meta: { titles: string[]; ids: Record<string, number> } | null = null;
  const tops: Record<string, string[][]> = {};

  async function load() {
    if (meta) return meta;
    const res = await sheets().spreadsheets.get({ spreadsheetId: spreadsheetId(), fields: "sheets.properties(sheetId,title)" });
    const props = (res.data.sheets ?? []).map((s) => s.properties!);
    meta = { titles: props.map((p) => p.title!), ids: Object.fromEntries(props.map((p) => [p.title!, p.sheetId!])) };
    if (meta.titles.length) {
      const top = await sheets().spreadsheets.values.batchGet({
        spreadsheetId: spreadsheetId(),
        ranges: meta.titles.map((t) => `'${t}'!A1:Z3`),
      });
      (top.data.valueRanges ?? []).forEach((vr, i) => {
        tops[meta!.titles[i]] = (vr.values ?? []).map((r) => r.map((c) => String(c ?? "")));
      });
    }
    return meta;
  }

  return {
    listTabs: async () => (await load()).titles,
    addTabs: async (names) => {
      const res = await sheets().spreadsheets.batchUpdate({
        spreadsheetId: spreadsheetId(),
        requestBody: { requests: names.map((title) => ({ addSheet: { properties: { title } } })) },
      });
      for (const reply of res.data.replies ?? []) {
        const p = reply.addSheet?.properties;
        if (p?.title && p.sheetId != null) meta!.ids[p.title] = p.sheetId;
      }
    },
    readFirstRow: async (tab) => (await load(), tops[tab]?.[0] ?? []),
    isEmpty: async (tab) => (await load(), (tops[tab] ?? []).every((r) => r.every((c) => c.trim() === ""))),
    writeRows: async (tab, rows) => {
      await sheets().spreadsheets.values.update({
        spreadsheetId: spreadsheetId(),
        range: `'${tab}'!A1`,
        valueInputOption: "RAW",
        requestBody: { values: rows },
      });
    },
    insertHeaderRow: async (tab, header) => {
      await sheets().spreadsheets.batchUpdate({
        spreadsheetId: spreadsheetId(),
        requestBody: {
          requests: [{ insertDimension: { range: { sheetId: meta!.ids[tab], dimension: "ROWS", startIndex: 0, endIndex: 1 }, inheritFromBefore: false } }],
        },
      });
      await sheets().spreadsheets.values.update({
        spreadsheetId: spreadsheetId(),
        range: `'${tab}'!A1`,
        valueInputOption: "RAW",
        requestBody: { values: [[...header]] },
      });
    },
  };
}

let setup: Promise<void> | null = null;

/** Checks and repairs the spreadsheet's tabs once per server instance (retried after a failure). */
export function ensureSheetOnce(): Promise<void> {
  setup ??= ensureSheetStructure(createSheetAdmin())
    .then((actions) => {
      for (const a of actions) console.info(`[google-sheet] ${a}`);
    })
    .catch((err) => {
      setup = null;
      throw err;
    });
  return setup;
}
