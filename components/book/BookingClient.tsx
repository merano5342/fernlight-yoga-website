"use client";

import { useCallback, useState } from "react";
import { BookingApp, type BookingAppProps } from "./BookingApp";
import { submitBooking } from "@/app/book/actions";
import type { BookingInput, BookResult } from "@/lib/booking/schema";

/** Client entry for /book: wires the server action and refreshes spot counts. */
export function BookingClient(props: Omit<BookingAppProps, "onBook" | "onFull">) {
  const [spots, setSpots] = useState(props.spots);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/spots", { cache: "no-store" });
      if (res.ok) setSpots(await res.json());
      else setSpots(null);
    } catch {
      // keep the last known counts
    }
  }, []);

  const onBook = async (input: BookingInput): Promise<BookResult> => {
    const result = await submitBooking(input);
    if (result.ok) void refresh();
    return result;
  };

  return <BookingApp {...props} spots={spots} onBook={onBook} onFull={refresh} />;
}
