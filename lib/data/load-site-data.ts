import { sampleData } from "./sample";
import { parseSiteData, SITE_TABS } from "@/lib/sheets/parse";
import type { Tabs } from "@/lib/sheets/serialize";
import type { SiteData } from "@/lib/schedule/types";

export type LoadDeps = {
  configured: boolean;
  readTabs: (names: string[]) => Promise<Tabs>;
  /** Creates missing tabs / header rows before reading. */
  ensure?: () => Promise<void>;
  /** True during `next build`: a sheet error must not fail the whole deploy. */
  building?: boolean;
};

/**
 * Without a configured sheet (local dev) we serve the design's sample data.
 * With one, errors propagate at runtime so ISR keeps serving the last good page.
 * During the deploy build there is no last good page yet, so we fall back to samples
 * (with a warning) and the live site picks up the sheet on its next 60-second refresh.
 */
export async function loadSiteData({ configured, readTabs, ensure, building = false }: LoadDeps): Promise<SiteData> {
  if (!configured) return sampleData;
  try {
    return await readSheet(readTabs, ensure);
  } catch (err) {
    if (!building) throw err;
    console.warn(`[google-sheet] build is using sample data because the sheet could not be read: ${(err as Error).message}`);
    return sampleData;
  }
}

async function readSheet(readTabs: LoadDeps["readTabs"], ensure: LoadDeps["ensure"]): Promise<SiteData> {
  await ensure?.();
  const tabs = await readTabs([...SITE_TABS]);
  const { data, warnings } = parseSiteData(tabs);
  for (const w of warnings) console.warn(`[google-sheet] ${w}`);
  return data;
}
