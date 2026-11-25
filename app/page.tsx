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
    <div className="home">
      <script
        type="application/ld+json"
        // JSON-LD for search engines; data comes from the sheet, escaped "<" keeps it inert
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildStudioJsonLd(data.studio, data.plans, SITE_URL)).replace(/</g, "\\u003c") }}
      />
      <div className="stage">
        <Header />
        <main>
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
