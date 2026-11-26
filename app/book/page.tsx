import type { Metadata, ResolvingMetadata } from "next";
import Link from "next/link";
import { BookingClient } from "@/components/book/BookingClient";
import { bookIntro, bookLead, bookLogo, bookNav, bookPage, bookTitle, bookWrap, eyebrow } from "@/components/site/styles";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getSpots } from "@/lib/booking/store";
import { getSiteData } from "@/lib/data/get-site-data";
import { bookMetadata } from "@/lib/seo/book-metadata";
import { BOOKING_DAYS, denverToday, expandSessions } from "@/lib/schedule/expand";

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export async function generateMetadata({ searchParams }: PageProps<"/book">, parent: ResolvingMetadata): Promise<Metadata> {
  const [params, data, inherited] = await Promise.all([searchParams, getSiteData(), parent]);
  return bookMetadata(data, { class: one(params.class), type: one(params.type), teacher: one(params.teacher) }, new Date(), inherited);
}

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
    <div className={bookPage}>
      <header className={cn(bookWrap, bookNav)}>
        <Link className={bookLogo} href="/">
          Fernlight.
        </Link>
        <Button asChild variant="link" size="link">
          <Link href="/">Back to the studio →</Link>
        </Button>
      </header>
      <section className={cn(bookWrap, bookIntro)}>
        <div>
          <span className={eyebrow}>Book a class</span>
          <h1 className={bookTitle}>Pick a day, then a class.</h1>
          <p className={bookLead}>
            {s.capacity} spots in every room. Choose a time that suits your week, leave your name and email, and we will hold your mat.
          </p>
        </div>
        {/* three drifting colour blocks */}
        <div className="relative h-[180px] w-[300px] flex-none max-tab:hidden" aria-hidden="true">
          <i className="absolute bottom-0 left-0 block h-[120px] w-[200px] animate-drift-a bg-[linear-gradient(135deg,oklch(0.78_0.05_140),oklch(0.9_0.04_100))]" />
          <i className="absolute right-0 bottom-0 block h-[150px] w-[76px] animate-drift-c bg-[linear-gradient(180deg,oklch(0.88_0.05_88),oklch(0.95_0.03_90))]" />
          <i className="absolute top-0 right-6 block size-[100px] animate-drift-b bg-[linear-gradient(160deg,oklch(0.8_0.08_62),oklch(0.92_0.05_85))]" />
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
      <footer className="mx-auto max-w-[1040px] px-8 pt-6 pb-10 font-sans text-[13px]/5 text-ink-soft max-phone:px-5">
        {s.street}, {s.city}, {s.region} {s.postalCode} · {s.phone}
      </footer>
    </div>
  );
}
