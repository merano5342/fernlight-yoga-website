import { expect, test } from "vitest";
import { formatDateLong, formatTime } from "@/lib/schedule/format";

test("formats morning time", () => {
  expect(formatTime("06:30")).toEqual({ time: "6:30", ampm: "am" });
});

test("formats noon as pm", () => {
  expect(formatTime("12:00")).toEqual({ time: "12:00", ampm: "pm" });
});

test("formats evening time", () => {
  expect(formatTime("19:00")).toEqual({ time: "7:00", ampm: "pm" });
});

test("formats a date string without timezone drift", () => {
  expect(formatDateLong("2026-11-26")).toBe("Thursday, November 26");
});
