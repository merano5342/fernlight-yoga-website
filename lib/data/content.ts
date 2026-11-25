/** Copy that rarely changes, kept in code (design doc §12.4). Text is verbatim from design rf/Editorial.dc.html. */

/** Drop photos into public/images/ with these names and set the path here to replace the gradient placeholders. */
export const photos: Record<"studioRoom" | "classInSession" | "propsShelf" | "yinSetup", string | undefined> = {
  studioRoom: undefined, // "/images/studio-room.jpg"
  classInSession: undefined, // "/images/class-in-session.jpg"
  propsShelf: undefined, // "/images/props-shelf.jpg"
  yinSetup: undefined, // "/images/yin-setup.jpg"
};

export const hero = {
  eyebrow: "Denver, Colorado · All levels welcome",
  alt: "Sunlit Fernlight studio with green mats, bolsters and blocks laid out",
};

export const about = {
  lede: "Fernlight began as a simple idea: a calm, sunlit room where neighbors could slow down together. Our studio is small on purpose — every class holds just {capacity} people, so your teacher knows your name and your practice.",
  values: [
    { title: "Grounded in breath", text: "Every class links movement to steady breathing." },
    { title: "Options, always", text: "Modifications for every body and every level." },
    { title: "Community first", text: "Tea after weekend classes, and no egos on the mat." },
  ],
};

export const studioRows = [
  { flip: false, photo: "classInSession", alt: "A small group, a calm room", t1: "A small group,", t2: "a calm room", eyebrow: "Small by design", text: "Up to {capacity} students move together while your teacher walks the room offering cues and gentle adjustments." },
  { flip: true, photo: "propsShelf", alt: "Everything you need is here", t1: "Everything you", t2: "need is here", eyebrow: "Props and mats", text: "Cork blocks, cotton straps, bolsters, blankets and fresh mats are free to use in every class." },
  { flip: false, photo: "yinSetup", alt: "Time to slow down", t1: "Time to", t2: "slow down", eyebrow: "Evening Yin & Restore", text: "Soft lighting and supportive props so you can fully let go." },
] as const;

export const steps = [
  { n: "01", title: "Arrive", text: "Come 10 minutes early, check in and grab props." },
  { n: "02", title: "Settle", text: "Begin seated with breath and an intention." },
  { n: "03", title: "Flow", text: "Move through poses with options for every level." },
  { n: "04", title: "Rest", text: "Close with savasana, stillness and tea." },
];

export const quotes = [
  { text: "I was nervous to start yoga, but Fernlight felt like home from day one. Small classes, real attention.", cite: "Priya S., Highlands" },
  { text: "Jonah's Power class is the best workout of my week, and the Sunday Yin is my reset.", cite: "Marcus T., Capitol Hill" },
  { text: "The intro offer let me try everything. Two weeks in, I signed up for monthly.", cite: "Hannah L., Baker" },
];

export const faqs = [
  { q: "What should I bring?", a: "Comfortable clothes you can move in and a water bottle. Mats, blocks and straps are available at the studio. We have mat rentals for $2." },
  { q: "I'm a first-time visitor. What should I expect?", a: "Come 10 minutes early, check in and grab props. Your teacher will welcome you, offer options for every level, and close the class with rest and tea." },
  // TODO(店家提供): replace with the studio's real cancellation policy.
  { q: "What is your cancellation policy?", a: "[YOUR CANCELLATION POLICY]" },
  { q: "How big are classes?", a: "Every class holds up to {capacity} students, so your teacher knows your name and your practice." },
];

export const fill = (text: string, capacity: number) => text.replaceAll("{capacity}", String(capacity));
