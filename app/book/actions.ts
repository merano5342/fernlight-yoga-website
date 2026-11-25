"use server";

import { revalidateTag } from "next/cache";
import { headers } from "next/headers";
import { bookClass, createRateLimiter } from "@/lib/booking/book";
import type { BookResult } from "@/lib/booking/schema";
import { BOOKINGS_TAG, getBookingStore } from "@/lib/booking/store";
import { getSiteData } from "@/lib/data/get-site-data";

const allow = createRateLimiter(5, 60_000);

export async function submitBooking(input: unknown): Promise<BookResult> {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "local";
  if (!allow(ip)) return { ok: false, reason: "rate_limited" };
  try {
    const data = await getSiteData();
    const result = await bookClass(input, { store: getBookingStore(), data, now: new Date() });
    // Any booking may have changed the sheet: drop the 10-second spot-count cache.
    revalidateTag(BOOKINGS_TAG, { expire: 0 });
    return result;
  } catch (err) {
    console.error("[booking] failed", err);
    return { ok: false, reason: "error" };
  }
}
