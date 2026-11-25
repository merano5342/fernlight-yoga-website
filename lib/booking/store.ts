import "server-only";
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

/** Remaining spots for the given class ids (uncached; always fresh). */
export async function getSpots(ids: string[], capacity: number): Promise<Record<string, number>> {
  const left = countSpots(await getBookingStore().list(), capacity);
  return Object.fromEntries(ids.map((id) => [id, left[id] ?? capacity]));
}
