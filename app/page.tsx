import { About } from "@/components/home/About";
import { Hero } from "@/components/home/Hero";
import { StudioRows } from "@/components/home/StudioRows";
import { Header } from "@/components/site/Header";
import { getSiteData } from "@/lib/data/get-site-data";

export const revalidate = 60;

export default async function Home() {
  const data = await getSiteData();
  const intro = data.plans.find((p) => p.featured);
  return (
    <div className="home">
      <div className="stage">
        <Header />
        <main>
          <Hero studio={data.studio} />
          <About capacity={data.studio.capacity} classesPerWeek={data.slots.length} intro={intro} />
          <StudioRows capacity={data.studio.capacity} />
        </main>
      </div>
    </div>
  );
}
