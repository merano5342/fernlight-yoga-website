import { describe, expect, test } from "vitest";
import { bookingInputSchema } from "@/lib/booking/schema";

const base = { classId: "yin-2026-11-28-1900", name: "Priya", email: "priya@example.com", company: "" };

describe("bookingInputSchema", () => {
  test("trims the name", () => {
    expect(bookingInputSchema.parse({ ...base, name: " Priya " }).name).toBe("Priya");
  });

  test("trims and lowercases the email", () => {
    expect(bookingInputSchema.parse({ ...base, email: "A@B.co " }).email).toBe("a@b.co");
  });

  test("rejects an email without a domain", () => {
    expect(bookingInputSchema.safeParse({ ...base, email: "a@b" }).success).toBe(false);
  });

  test("rejects a blank name", () => {
    expect(bookingInputSchema.safeParse({ ...base, name: "   " }).success).toBe(false);
  });

  test("rejects names longer than 80 characters", () => {
    expect(bookingInputSchema.safeParse({ ...base, name: "x".repeat(81) }).success).toBe(false);
  });

  test("rejects a filled honeypot", () => {
    expect(bookingInputSchema.safeParse({ ...base, company: "x" }).success).toBe(false);
  });

  test("rejects a malformed class id", () => {
    expect(bookingInputSchema.safeParse({ ...base, classId: "nope" }).success).toBe(false);
  });

  test("treats a missing honeypot as empty", () => {
    const rest: Partial<typeof base> = { ...base };
    delete rest.company;
    expect(bookingInputSchema.parse(rest).company).toBe("");
  });
});
