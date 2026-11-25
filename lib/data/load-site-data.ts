import { sampleData } from "./sample";
import { parseSiteData, SITE_TABS } from "@/lib/sheets/parse";
import type { Tabs } from "@/lib/sheets/serialize";
import type { SiteData } from "@/lib/schedule/types";

export type LoadDeps = {
  configured: boolean;
  readTabs: (names: string[]) => Promise<Tabs>;
};

/**
 * Without a configured sheet (local dev) we serve the design's sample data.
 * With one, errors propagate so ISR keeps serving the last good page.
 */
export async function loadSiteData({ configured, readTabs }: LoadDeps): Promise<SiteData> {
  if (!configured) return sampleData;
  const tabs = await readTabs([...SITE_TABS]);
  const { data, warnings } = parseSiteData(tabs);
  for (const w of warnings) console.warn(`[google-sheet] ${w}`);
  return data;
}
