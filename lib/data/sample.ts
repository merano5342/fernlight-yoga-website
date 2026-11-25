import type { DayKey, SiteData, Slot } from "@/lib/schedule/types";

/** Sample data taken verbatim from design rf/Main.dc.html and Editorial.dc.html. */

const week: Record<DayKey, [string, string, string][]> = {
  mon: [["06:30", "vinyasa", "maya"], ["12:00", "gentle", "elena"], ["17:30", "beginner", "elena"], ["19:00", "yin", "jonah"]],
  tue: [["06:30", "power", "jonah"], ["12:00", "gentle", "elena"], ["17:30", "vinyasa", "maya"], ["19:00", "beginner", "elena"]],
  wed: [["06:30", "vinyasa", "maya"], ["12:00", "beginner", "elena"], ["17:30", "power", "jonah"], ["19:00", "yin", "jonah"]],
  thu: [["06:30", "gentle", "elena"], ["12:00", "vinyasa", "maya"], ["17:30", "beginner", "elena"], ["19:00", "yin", "maya"]],
  fri: [["06:30", "vinyasa", "maya"], ["12:00", "gentle", "elena"], ["17:30", "power", "jonah"]],
  sat: [["08:30", "vinyasa", "maya"], ["10:00", "beginner", "elena"], ["16:00", "yin", "jonah"]],
  sun: [["08:30", "gentle", "elena"], ["10:00", "power", "jonah"], ["17:00", "yin", "maya"]],
};

const slots: Slot[] = (Object.keys(week) as DayKey[]).flatMap((day) =>
  week[day].map(([time, type, teacher]) => ({ day, time, type, teacher })),
);

export const sampleData: SiteData = {
  studio: {
    name: "Fernlight Yoga Studio",
    tagline: "A warm neighborhood studio with small group classes, caring teachers, and room to grow at your own pace.",
    street: "1234 Example Avenue",
    city: "Denver",
    region: "CO",
    postalCode: "80202",
    phone: "(303) 555-0123",
    email: "hello@fernlight.example",
    hours: [
      { label: "Mon–Fri", value: "6 AM–8 PM" },
      { label: "Sat–Sun", value: "7:30 AM–6 PM" },
    ],
    mapEmbedUrl: "",
    mapLink: "https://maps.google.com/?q=1234+Example+Avenue+Denver+CO+80202",
    capacity: 12,
  },
  classTypes: {
    beginner: { id: "beginner", name: "Beginner Basics", minutes: 60, level: 1, levelLabel: "Gentle", blurb: "Foundational poses, alignment and breath at a patient pace." },
    gentle: { id: "gentle", name: "Gentle Flow", minutes: 60, level: 2, levelLabel: "Easy", blurb: "Slow, mindful movement to loosen up and settle the mind." },
    yin: { id: "yin", name: "Yin & Restore", minutes: 75, level: 1, levelLabel: "Gentle", blurb: "Long-held floor poses and deep rest to release tension." },
    vinyasa: { id: "vinyasa", name: "Vinyasa Flow", minutes: 60, level: 3, levelLabel: "Moderate", blurb: "Breath-linked sequences that build heat, strength and grace." },
    power: { id: "power", name: "Power Yoga", minutes: 60, level: 5, levelLabel: "Challenging", blurb: "Strong, athletic practice for stamina, balance and focus." },
  },
  teachers: {
    maya: { id: "maya", name: "Maya Fern", role: "Vinyasa & Yin", initial: "M", tone: "forest", bio: "Maya loves slow mornings and creative flows. Her classes feel like a deep breath after a busy week." },
    elena: { id: "elena", name: "Elena Sol", role: "Gentle & Beginners", initial: "E", tone: "clay", bio: "Elena has a gift for making first classes feel easy. Expect patient cues, gentle humor and lots of options." },
    jonah: { id: "jonah", name: "Jonah Pine", role: "Power & Restore", initial: "J", tone: "sage", bio: "Jonah teaches strong, grounded classes inspired by Colorado trails, always ending with a long, sweet rest." },
  },
  slots,
  exceptions: [],
  plans: [
    { name: "Intro Offer", price: "$39", per: "Two weeks unlimited", features: ["New students only", "Any class, any day", "Free mat rental"], featured: true, tag: "Best for new students" },
    { name: "Drop-in", price: "$22", per: "Single class", features: ["Valid for 30 days", "Any class"], featured: false },
    { name: "5-Class Pack", price: "$95", per: "$19 per class", features: ["Valid for 3 months", "Shareable with a friend"], featured: false },
    { name: "Monthly Unlimited", price: "$119", per: "Per month", features: ["Unlimited classes", "10% off workshops", "Cancel anytime"], featured: false },
  ],
};
