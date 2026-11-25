export type DayKey = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

export type ClassType = {
  id: string;
  name: string;
  minutes: number;
  level: 1 | 2 | 3 | 4 | 5;
  levelLabel: string;
  blurb: string;
};

export type Teacher = {
  id: string;
  name: string;
  role: string;
  bio: string;
  photo?: string;
  initial: string;
  tone: "forest" | "clay" | "sage";
};

/** time is 24h "HH:MM", e.g. "06:30" */
export type Slot = { day: DayKey; time: string; type: string; teacher: string };

export type ScheduleException = {
  date: string;
  time?: string;
  cancelled?: boolean;
  closed?: boolean;
};

export type Plan = {
  name: string;
  price: string;
  per: string;
  features: string[];
  featured: boolean;
  tag?: string;
};

export type Studio = {
  name: string;
  tagline: string;
  street: string;
  city: string;
  region: string;
  postalCode: string;
  phone: string;
  email: string;
  hours: { label: string; value: string }[];
  mapEmbedUrl: string;
  mapLink: string;
  capacity: number;
};

export type SiteData = {
  studio: Studio;
  classTypes: Record<string, ClassType>;
  teachers: Record<string, Teacher>;
  slots: Slot[];
  exceptions: ScheduleException[];
  plans: Plan[];
};

export type Session = {
  id: string;
  date: string;
  time: string;
  startsAt: Date;
  type: ClassType;
  teacher: Teacher;
  started: boolean;
};
