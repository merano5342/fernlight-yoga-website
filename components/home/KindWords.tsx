import { eyebrow, wrap } from "@/components/site/styles";
import { quotes } from "@/lib/data/content";
import { cn } from "@/lib/utils";

export function KindWords() {
  return (
    <section
      className="mt-[110px] bg-[linear-gradient(to_bottom_left,oklch(0.38_0.055_150),oklch(0.27_0.04_160))] text-forest-ink max-tab:mt-20"
      id="proof"
      aria-label="Kind words"
    >
      <div className={cn(wrap, "pt-20 pb-[92px]")}>
        <span className={cn(eyebrow, "text-wheat")}>Kind words</span>
        <div className="mt-11 grid grid-cols-3 gap-10 max-tab:grid-cols-1 max-tab:gap-7">
          {quotes.map((q) => (
            <blockquote className="m-0 font-serif text-[22px]/8 font-light text-forest-ink" key={q.cite}>
              “{q.text}”<cite className="mt-4 block font-sans text-[11px]/4 font-medium tracking-[.2em] text-wheat uppercase not-italic">{q.cite}</cite>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
