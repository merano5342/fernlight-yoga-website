import { About } from "@/components/home/About";
import { Hero } from "@/components/home/Hero";
import { ClassCards } from "@/components/home/ClassCards";
import { Contact } from "@/components/home/Contact";
import { Faq } from "@/components/home/Faq";
import { KindWords } from "@/components/home/KindWords";
import { Pricing } from "@/components/home/Pricing";
import { Schedule } from "@/components/home/Schedule";
import { StudioRows } from "@/components/home/StudioRows";
import { Teachers } from "@/components/home/Teachers";
import { Header } from "@/components/site/Header";
import { getSiteData } from "@/lib/data/get-site-data";
import { denverToday, expandSessions } from "@/lib/schedule/expand";
import { buildStudioJsonLd } from "@/lib/seo/json-ld";
import { SITE_URL } from "@/lib/seo/site-url";

export const revalidate = 60;

export default async function Home() {
  const data = await getSiteData();
  const intro = data.plans.find((p) => p.featured);
  const now = new Date();
  const today = denverToday(now);
  const sessions = expandSessions(data, today, 8, now); // one spare day for a stale cached page
  return (
    <div>
      <script
        type="application/ld+json"
        // JSON-LD for search engines; data comes from the sheet, escaped "<" keeps it inert
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildStudioJsonLd(data.studio, data.plans, SITE_URL)).replace(/</g, "\\u003c") }}
      />
      {/* warm glow behind the top of the page, faded out with a mask */}
      <div className="relative before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:z-0 before:h-[1300px] before:[background:radial-gradient(ellipse_at_80%_20%,oklch(88%_.05_80)_0%,transparent_55%),radial-gradient(ellipse_at_10%_90%,oklch(80%_.06_145)_0%,transparent_50%),var(--background)] before:[mask-image:linear-gradient(to_bottom,#000_55%,transparent_100%)] before:content-['']">
        <Header />
        <main className="relative z-1">
          <Hero studio={data.studio} />
          <About capacity={data.studio.capacity} classesPerWeek={data.slots.length} intro={intro} />
          <StudioRows capacity={data.studio.capacity} />
          <Schedule sessions={sessions} today={today} classTypes={data.classTypes} />
          <ClassCards classTypes={data.classTypes} />
          <Teachers teachers={data.teachers} />
          <Pricing plans={data.plans} />
          <KindWords />
          <Faq capacity={data.studio.capacity} />
          <Contact studio={data.studio} />
        </main>
      </div>
    </div>
  );
}
