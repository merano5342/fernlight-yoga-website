import { z } from "zod";
import { parseClassId } from "@/lib/schedule/class-id";

export const bookingInputSchema = z.object({
  classId: z.string().refine((id) => parseClassId(id) !== null, "Unknown class"),
  name: z.string().trim().min(1, "Please enter your name").max(80, "Please keep it under 80 characters"),
  email: z.string().trim().toLowerCase().pipe(z.email("Please enter a valid email")),
  /** Honeypot: hidden from people, bots tend to fill it. */
  company: z.string().max(0).optional().default(""),
});

export type BookingFormValues = z.input<typeof bookingInputSchema>;
export type BookingInput = z.output<typeof bookingInputSchema>;

export type BookFailure = "invalid" | "not_found" | "started" | "full" | "duplicate" | "rate_limited" | "error";

export type BookResult =
  | { ok: true; session: { id: string; date: string; time: string; className: string; teacher: string } }
  | { ok: false; reason: BookFailure };

export const FAILURE_MESSAGES: Record<BookFailure, string> = {
  invalid: "Please check your name and email.",
  not_found: "This class is no longer available. Please pick another time.",
  started: "This class has already started. Please pick another time.",
  full: "Sorry, this class just filled up.",
  duplicate: "You're already booked for this class.",
  rate_limited: "Too many tries in a row. Please wait a minute and try again.",
  error: "Something went wrong. Please try again.",
};
