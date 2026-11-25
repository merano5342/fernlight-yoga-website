import { Photo } from "@/components/site/Photo";
import { SectionHeading } from "@/components/site/SectionHeading";
import { eyebrow, section, wrap } from "@/components/site/styles";
import { Card } from "@/components/ui/card";
import { fill, photos, steps, studioRows } from "@/lib/data/content";
import { cn } from "@/lib/utils";

export function StudioRows({ capacity }: { capacity: number }) {
  return (
    <section className={cn(wrap, section)} id="studio">
      <SectionHeading eyebrow="Inside the studio" line1="What a class" line2="looks like" />
      {studioRows.map((r) => (
        // Photo on one side; title and text in the other column, flush to the photo side.
        <div className="relative mb-[110px] grid grid-cols-12 items-start max-tab:mb-[72px] max-tab:flex max-tab:flex-col" key={r.t1}>
          <Photo
            src={photos[r.photo]}
            alt={r.alt}
            sizes="(max-width: 900px) 100vw, 630px"
            className={cn("reveal row-span-2 row-start-1 min-h-[400px] max-tab:min-h-[240px] max-tab:w-full", r.flip ? "col-start-6 col-end-13" : "col-start-1 col-end-8")}
          />
          <h2
            className={cn(
              "reveal row-start-1 m-0 self-start font-serif text-[52px]/[.98] font-light tracking-[-.02em] text-ink",
              r.flip ? "col-start-1 col-end-6 pr-7 text-right" : "col-start-8 col-end-13 pl-7",
              "max-tab:mt-5 max-tab:mb-3.5 max-tab:p-0 max-tab:text-left max-tab:text-[44px] max-phone:text-[38px]",
            )}
          >
            {r.t1}
            <em className="block font-normal not-italic">{r.t2}</em>
          </h2>
          <div
            className={cn(
              "reveal row-start-2 self-end",
              r.flip ? "col-start-1 col-end-6 pr-7 text-right" : "col-start-8 col-end-13 pl-7",
              "max-tab:p-0 max-tab:text-left",
            )}
          >
            <span className={eyebrow}>{r.eyebrow}</span>
            <p className="mt-3 mb-0 font-sans text-base/[26px] text-ink-soft">{fill(r.text, capacity)}</p>
          </div>
        </div>
      ))}
      <div className="reveal grid grid-cols-4 gap-2 max-tab:grid-cols-2 max-phone:grid-cols-1">
        {steps.map((s) => (
          <Card className="px-5 pt-[22px] pb-6" key={s.n}>
            <b className="mb-[18px] block font-serif text-[44px]/none font-light text-fern">{s.n}</b>
            <h3 className="mb-1.5 font-serif text-xl/[26px]">{s.title}</h3>
            <p className="m-0 font-sans text-sm/[22px] text-ink-soft">{s.text}</p>
          </Card>
        ))}
      </div>
    </section>
  );
}
