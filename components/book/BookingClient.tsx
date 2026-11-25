"use client";

import { BookingApp, type BookingAppProps } from "./BookingApp";
import type { BookResult } from "@/lib/booking/schema";

/** Client entry for /book. Booking is not wired to the server yet (Task 8). */
export function BookingClient(props: Omit<BookingAppProps, "onBook">) {
  const onBook = async (): Promise<BookResult> => ({ ok: false, reason: "error" });
  return <BookingApp {...props} onBook={onBook} />;
}
