import Link from "next/link";
import { Photo } from "@/components/site/Photo";
import { eyebrow, wrap } from "@/components/site/styles";
import { Button } from "@/components/ui/button";
import { hero, photos } from "@/lib/data/content";
import type { Studio } from "@/lib/schedule/types";
import { cn } from "@/lib/utils";

/** Desktop: title, eyebrow and intro are placed over the canvas; from 900px down they stack. */
const placed = "absolute z-3 max-tab:relative max-tab:inset-auto";

export function Hero({ studio }: { studio: Studio }) {
  return (
    <section className={wrap} id="top">
      <div className="relative mt-6 h-[640px] max-tab:mt-5 max-tab:flex max-tab:h-auto max-tab:flex-col max-tab:gap-5">
        <span className={cn(eyebrow, placed, "top-[60px] left-1")}>{hero.eyebrow}</span>
        <h1
          className={cn(
            placed,
            "top-24 left-0 m-0 animate-rise font-serif text-[108px]/[.94] font-light tracking-[-.025em] text-ink [animation-delay:.15s]",
            "max-desk:text-[88px] max-tab:text-[56px]/[.98] max-phone:text-[48px]",
          )}
        >
          Fernlight<em className="ml-[74px] block font-normal not-italic max-tab:ml-[34px]">Yoga Studio</em>
        </h1>
        <Photo
          src={photos.studioRoom}
          alt={hero.alt}
          sizes="(max-width: 900px) 100vw, 640px"
          priority
          className={cn(
            "absolute top-10 right-0 h-[410px] w-[640px] max-desk:w-[540px] max-tab:relative max-tab:inset-auto max-tab:order-4 max-tab:h-[240px] max-tab:w-full",
            // white veil on the photo's left edge so the overlapping title stays readable; screen only lightens, keeping the photo's warm tones
            "after:pointer-events-none after:absolute after:inset-0 after:z-1 after:bg-[linear-gradient(90deg,rgb(255_255_255/.3),transparent_60%)] after:mix-blend-screen after:content-['']",
          )}
        />
        <div className={cn(placed, "bottom-[30px] left-0 w-[340px] animate-rise [animation-delay:.5s] max-tab:order-3 max-tab:w-auto")}>
          <p className="mt-0 mb-5 font-sans text-base/[26px] text-ink-soft">{studio.tagline}</p>
          <div className="inline-flex items-center gap-7 max-tab:flex-wrap max-tab:gap-5">
            <Button asChild>
              <Link href="/book">
                <span>Book your trial class</span>
                <span aria-hidden="true">→</span>
              </Link>
            </Button>
            <Button asChild variant="link" size="link">
              <a href="#schedule">View schedule</a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
