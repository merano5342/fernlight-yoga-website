import type { Plan, Studio } from "@/lib/schedule/types";

const DAY: Record<string, string> = { mon: "Mo", tue: "Tu", wed: "We", thu: "Th", fri: "Fr", sat: "Sa", sun: "Su" };
const DASH = /\s*[–—-]\s*/;

function to24(t: string): string | null {
  const m = /^(\d{1,2})(?::(\d{2}))?\s*(am|pm)$/i.exec(t.trim());
  if (!m) return null;
  let h = Number(m[1]) % 12;
  if (m[3].toLowerCase() === "pm") h += 12;
  return `${String(h).padStart(2, "0")}:${m[2] ?? "00"}`;
}

/** "Mon–Fri" + "6 AM–8 PM" → "Mo-Fr 06:00-20:00"; returns null when the sheet text can't be read. */
function openingHours(label: string, value: string): string | null {
  const days = label.split(DASH).map((d) => DAY[d.trim().slice(0, 3).toLowerCase()]);
  const times = value.split(DASH).map(to24);
  if (days.some((d) => !d) || times.length !== 2 || times.some((t) => !t)) return null;
  return `${days.join("-")} ${times.join("-")}`;
}

const amount = (price: string) => Number(price.replace(/[^\d.]/g, ""));

export function buildStudioJsonLd(studio: Studio, plans: Plan[], siteUrl: string): object {
  const priced = plans.filter((p) => !Number.isNaN(amount(p.price)) && amount(p.price) > 0).sort((a, b) => amount(a.price) - amount(b.price));
  return {
    "@context": "https://schema.org",
    "@type": "ExerciseGym",
    name: studio.name,
    description: studio.tagline,
    url: siteUrl,
    telephone: studio.phone,
    email: studio.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: studio.street,
      addressLocality: studio.city,
      addressRegion: studio.region,
      postalCode: studio.postalCode,
      addressCountry: "US",
    },
    hasMap: studio.mapLink || undefined,
    openingHours: studio.hours.map((h) => openingHours(h.label, h.value)).filter(Boolean),
    priceRange: priced.length ? `${priced[0].price}–${priced[priced.length - 1].price}` : undefined,
  };
}
