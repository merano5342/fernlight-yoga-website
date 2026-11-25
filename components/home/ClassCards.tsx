import Link from "next/link";
import { SectionHeading } from "@/components/site/SectionHeading";
import { section, wrap } from "@/components/site/styles";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ClassGlyph } from "./ClassGlyph";
import type { ClassType } from "@/lib/schedule/types";

const WORDS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];

export function ClassCards({ classTypes }: { classTypes: Record<string, ClassType> }) {
  const types = Object.values(classTypes);
  return (
    <section className={cn(wrap, section)} id="classes">
      <SectionHeading eyebrow="Class types" line1={`${WORDS[types.length] ?? types.length} ways`} line2="to practice" />
      <div className="reveal grid grid-cols-5 gap-2 max-desk:grid-cols-3 max-tab:grid-cols-2 max-phone:grid-cols-1">
        {types.map((c, i) => (
          <Card asChild key={c.id} className="group block px-[18px] pt-[22px] pb-6 text-inherit no-underline">
          <Link href={`/book?type=${c.id}`}>
            <div className="mb-3.5 flex h-[72px] items-center justify-between gap-3.5">
              <b className="block flex-none font-serif text-[44px]/none font-light text-fern">{String(i + 1).padStart(2, "0")}</b>
              <ClassGlyph type={c.id} />
            </div>
            <h3 className="mb-1.5 font-serif text-[19px]/6 whitespace-nowrap max-tab:whitespace-normal">{c.name}</h3>
            <p className="mt-0 mb-3 font-sans text-[13px]/5 text-ink-soft">{c.blurb}</p>
            <small className="font-sans text-[11px]/4 font-medium tracking-[.14em] uppercase text-ink-soft">
              {c.minutes} min · {c.levelLabel}
            </small>
          </Link>
          </Card>
        ))}
      </div>
    </section>
  );
}
