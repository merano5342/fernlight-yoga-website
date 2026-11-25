import { describe, expect, test } from "vitest";
import { buildStudioJsonLd } from "@/lib/seo/json-ld";
import { sampleData } from "@/lib/data/sample";

describe("buildStudioJsonLd", () => {
  const ld = buildStudioJsonLd(sampleData.studio, sampleData.plans, "https://fernlight.example") as Record<string, unknown>;

  test("describes a Denver exercise gym", () => {
    expect(ld["@context"]).toBe("https://schema.org");
    expect(ld["@type"]).toBe("ExerciseGym");
    expect(ld.name).toBe("Fernlight Yoga Studio");
    expect(ld.url).toBe("https://fernlight.example");
  });

  test("includes the postal address", () => {
    expect(ld.address).toEqual({
      "@type": "PostalAddress",
      streetAddress: "1234 Example Avenue",
      addressLocality: "Denver",
      addressRegion: "CO",
      postalCode: "80202",
      addressCountry: "US",
    });
  });

  test("includes contact details", () => {
    expect(ld.telephone).toBe("(303) 555-0123");
    expect(ld.email).toBe("hello@fernlight.example");
  });

  test("price range spans the cheapest to the dearest plan", () => {
    expect(ld.priceRange).toBe("$22–$119");
  });

  test("opening hours become schema.org day ranges", () => {
    expect(ld.openingHours).toEqual(["Mo-Fr 06:00-20:00", "Sa-Su 07:30-18:00"]);
  });
});
