import type { Metadata, ResolvedMetadata } from "next";
import { BOOKING_DAYS, denverToday, expandSessions } from "@/lib/schedule/expand";
import { formatDateLong, formatTime } from "@/lib/schedule/format";
import type { SiteData } from "@/lib/schedule/types";

export const BOOK_TITLE = "Book a class · Fernlight Yoga Studio";
const BOOK_DESCRIPTION =
  "Pick a day, then a class at Fernlight Yoga Studio in Denver. Small groups — leave your name and email and we will hold your mat.";
const SITE_NAME = "Fernlight Yoga Studio";

type BookQuery = { class?: string; type?: string; teacher?: string };

/** The only parts of the parent metadata this page reuses: its share images. */
type InheritedImages = {
  openGraph?: Pick<NonNullable<ResolvedMetadata["openGraph"]>, "images"> | null;
  twitter?: Pick<NonNullable<ResolvedMetadata["twitter"]>, "images"> | null;
};

const firstName = (name: string) => name.split(" ")[0];

/** Title and description for the shared link's preview: the class itself, a teacher, or a class type. */
function describe(data: SiteData, query: BookQuery, now: Date): { title: string; description: string } | null {
  if (query.class) {
    const s = expandSessions(data, denverToday(now), BOOKING_DAYS, now).find((x) => x.id === query.class);
    if (!s) return null;
    const t = formatTime(s.time);
    return {
      title: `${s.type.name} with ${firstName(s.teacher.name)} · ${formatDateLong(s.date)} at ${t.time} ${t.ampm}`,
      description: `${s.type.minutes} min · ${s.type.levelLabel}. ${s.type.blurb} Reserve your mat at ${SITE_NAME} in Denver — ${data.studio.capacity} spots per class.`.replace(/\s+/g, " "),
    };
  }
  const teacher = query.teacher ? data.teachers[query.teacher] : undefined;
  const type = query.type ? data.classTypes[query.type] : undefined;
  if (query.teacher && !teacher) return null;
  if (query.type && !type) return null;
  if (!teacher && !type) return null;
  const who = teacher ? ` with ${firstName(teacher.name)}` : "";
  const what = type ? `${type.name} classes` : "Classes";
  return {
    title: `${what}${who} · ${SITE_NAME}`,
    description: `${type ? `${type.blurb} ` : ""}${teacher ? `${teacher.bio} ` : ""}See the next two weeks and book a small-group class in Denver.`,
  };
}

/**
 * Builds /book metadata. openGraph and twitter are spelled out in full, and the share image is carried over
 * from the parent, because Next.js replaces these objects rather than merging them.
 */
export function bookMetadata(
  data: SiteData,
  query: BookQuery,
  now: Date,
  parent?: InheritedImages,
): Metadata {
  const found = describe(data, query, now);
  const title = found?.title ?? BOOK_TITLE;
  const description = found?.description ?? BOOK_DESCRIPTION;
  const qs = new URLSearchParams(
    Object.entries(query).filter((e): e is [string, string] => found !== null && typeof e[1] === "string"),
  ).toString();
  return {
    title,
    description,
    alternates: { canonical: "/book" },
    openGraph: { type: "website", siteName: SITE_NAME, locale: "en_US", title, description, url: qs ? `/book?${qs}` : "/book", images: parent?.openGraph?.images },
    twitter: { card: "summary_large_image", title, description, images: parent?.twitter?.images },
  };
}
