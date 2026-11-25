import "server-only";
import { unstable_cache } from "next/cache";
import { hasSheetConfig, readTabs } from "@/lib/sheets/client";
import { loadSiteData } from "./load-site-data";

/** Site content, cached for 60 seconds (design doc §6). */
export const getSiteData = unstable_cache(
  () => loadSiteData({ configured: hasSheetConfig(), readTabs }),
  ["site-data"],
  { revalidate: 60, tags: ["site"] },
);
