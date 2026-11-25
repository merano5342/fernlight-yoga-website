import "server-only";
import { unstable_cache } from "next/cache";
import { hasSheetConfig } from "@/lib/sheets/client";
import { countSpots, type BookingStore } from "./book";
import { chooseStore } from "./choose-store";
import { MemoryStore } from "./memory-store";
import { SheetStore } from "./sheet-store";

const g = globalThis as unknown as { __fernlightMemoryStore?: MemoryStore };

/** Google Sheet when configured; otherwise an in-memory store so local dev can book end to end. */
export function getBookingStore(): BookingStore {
  const choice = chooseStore({ configured: hasSheetConfig(), vercelEnv: process.env.VERCEL_ENV });
  if (choice === "sheet") return new SheetStore();
  if (choice === "unavailable") throw new Error("Booking store unavailable: Google Sheet env vars are missing in production");
  g.__fernlightMemoryStore ??= new MemoryStore();
  return g.__fernlightMemoryStore;
}

export const BOOKINGS_TAG = "bookings";

/**
 * Spot counts for display only: cached 10 s (and cleared after every booking) so busy pages don't
 * exhaust the Sheets read quota. Booking decisions in bookClass always read the sheet directly.
 */
const cachedSheetList = unstable_cache(() => new SheetStore().list(), ["bookings-list"], {
  revalidate: 10,
  tags: [BOOKINGS_TAG],
});

/** Remaining spots for the given class ids. */
export async function getSpots(ids: string[], capacity: number): Promise<Record<string, number>> {
  const store = getBookingStore();
  const records = store instanceof SheetStore ? await cachedSheetList() : await store.list();
  const left = countSpots(records, capacity);
  return Object.fromEntries(ids.map((id) => [id, left[id] ?? capacity]));
}
