import "server-only";
import { unstable_cache } from "next/cache";
import { ensureSheetOnce, hasSheetConfig, readTabs } from "@/lib/sheets/client";
import { loadSiteData } from "./load-site-data";

/** Site content, cached for 60 seconds (design doc §6). */
export const getSiteData = unstable_cache(
  () => loadSiteData({
      configured: hasSheetConfig(),
      readTabs,
      ensure: ensureSheetOnce,
      building: process.env.NEXT_PHASE === "phase-production-build",
    }),
  ["site-data"],
  { revalidate: 60, tags: ["site"] },
);
