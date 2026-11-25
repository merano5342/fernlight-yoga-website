import type { Metadata } from "next";
import Link from "next/link";
import { BookingClient } from "@/components/book/BookingClient";

import { getSpots } from "@/lib/booking/store";
import { getSiteData } from "@/lib/data/get-site-data";
import { BOOKING_DAYS, denverToday, expandSessions } from "@/lib/schedule/expand";

export const metadata: Metadata = {
  title: "Book a class · Fernlight Yoga Studio",
  description: "Pick a day, then a class at Fernlight Yoga Studio in Denver. Small groups — leave your name and email and we will hold your mat.",
  alternates: { canonical: "/book" },
};

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function BookPage({ searchParams }: PageProps<"/book">) {
  const params = await searchParams;
  const data = await getSiteData();
  const now = new Date();
  const today = denverToday(now);
  const sessions = expandSessions(data, today, BOOKING_DAYS, now);
  const spots = await getSpots(
    sessions.map((x) => x.id),
    data.studio.capacity,
  ).catch((err) => {
    // Never invent counts: the page shows a notice and the server still checks capacity on submit.
    console.error("[book] could not read spots", err);
    return null;
  });
  const s = data.studio;
  return (
    <div className="bookpage">
      <header className="wrap nav">
        <Link className="logo" href="/">
          Fernlight.
        </Link>
        <Link className="back" href="/">
          Back to the studio →
        </Link>
      </header>
      <section className="wrap hero">
        <div>
          <span className="eyebrow">Book a class</span>
          <h1>Pick a day, then a class.</h1>
          <p>
            {s.capacity} spots in every room. Choose a time that suits your week, leave your name and email, and we will hold your mat.
          </p>
        </div>
        <div className="art" aria-hidden="true">
          <i className="a1" />
          <i className="a3" />
          <i className="a2" />
        </div>
      </section>
      <BookingClient
        sessions={sessions}
        classTypes={data.classTypes}
        teachers={data.teachers}
        spots={spots}
        today={today}
        initial={{ classId: one(params.class), type: one(params.type), teacher: one(params.teacher), day: one(params.day) }}
      />
      <footer className="foot wrap">
        {s.street}, {s.city}, {s.region} {s.postalCode} · {s.phone}
      </footer>
    </div>
  );
}
