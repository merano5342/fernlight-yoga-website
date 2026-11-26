import { describe, expect, test } from "vitest";
import { bookMetadata, BOOK_TITLE } from "@/lib/seo/book-metadata";
import { sampleData } from "@/lib/data/sample";

// Wed 2026-11-25 at 12:30 in Denver
const now = new Date("2026-11-25T19:30:00Z");

describe("bookMetadata", () => {
  test("a class link previews the class name, teacher and time", () => {
    const m = bookMetadata(sampleData, { class: "yin-2026-11-26-1900" }, now);
    expect(m.title).toBe("Yin & Restore with Maya · Thursday, November 26 at 7:00 pm");
    expect(m.openGraph?.title).toBe(m.title);
    expect(m.description).toMatch(/^75 min · Gentle\. /);
    expect(m.openGraph?.url).toBe("/book?class=yin-2026-11-26-1900");
    expect(m.alternates?.canonical).toBe("/book");
  });

  test("a teacher link previews classes with that teacher", () => {
    expect(bookMetadata(sampleData, { teacher: "jonah" }, now).title).toBe("Classes with Jonah · Fernlight Yoga Studio");
  });

  test("a type link previews that class type", () => {
    expect(bookMetadata(sampleData, { type: "power" }, now).title).toBe("Power Yoga classes · Fernlight Yoga Studio");
  });

  test("unknown or expired links fall back to the generic booking title", () => {
    expect(bookMetadata(sampleData, {}, now).title).toBe(BOOK_TITLE);
    expect(bookMetadata(sampleData, { class: "yin-2020-01-01-1900" }, now).title).toBe(BOOK_TITLE);
    expect(bookMetadata(sampleData, { class: "nope" }, now).title).toBe(BOOK_TITLE);
    expect(bookMetadata(sampleData, { teacher: "nobody" }, now).title).toBe(BOOK_TITLE);
  });

  test("keeps the site name and large card on every variant", () => {
    const m = bookMetadata(sampleData, { class: "yin-2026-11-26-1900" }, now);
    expect(m.openGraph).toMatchObject({ siteName: "Fernlight Yoga Studio", type: "website" });
    expect(m.twitter).toMatchObject({ card: "summary_large_image", title: m.title });
  });

  test("carries the parent's share image over, since openGraph replaces rather than merges", () => {
    const images = [{ url: "https://fernlight.example/opengraph-image" }];
    const m = bookMetadata(sampleData, { teacher: "jonah" }, now, { openGraph: { images }, twitter: { images } });
    expect(m.openGraph?.images).toBe(images);
    expect(m.twitter?.images).toBe(images);
  });
});
