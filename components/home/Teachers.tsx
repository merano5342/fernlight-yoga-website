import Image from "next/image";
import Link from "next/link";
import { SectionHeading } from "@/components/site/SectionHeading";
import { eyebrow, section, wrap } from "@/components/site/styles";
import { Button } from "@/components/ui/button";
import type { Teacher } from "@/lib/schedule/types";
import { cn } from "@/lib/utils";

/** Colour block behind a teacher's initial (or photo), by the sheet's tone. */
const TONE: Record<string, string> = {
  forest: "bg-[linear-gradient(150deg,oklch(0.42_0.06_150),oklch(0.3_0.045_158))] text-forest-ink",
  clay: "bg-[linear-gradient(150deg,oklch(0.84_0.07_65),oklch(0.72_0.09_55))] text-[var(--clay-ink)]",
  sage: "bg-[linear-gradient(150deg,oklch(0.74_0.06_140),oklch(0.6_0.06_148))] text-ink",
};

export function Teachers({ teachers }: { teachers: Record<string, Teacher> }) {
  return (
    <section className={cn(wrap, section)} id="teachers">
      <SectionHeading eyebrow="Meet the teachers" line1="Guides" line2="who care" />
      <div className="reveal grid grid-cols-3 gap-8 max-tab:grid-cols-1 max-tab:gap-10">
        {Object.values(teachers).map((t) => (
          <div className="group" key={t.id}>
            <div className={cn("relative mb-5 h-[230px] overflow-hidden", TONE[t.tone])} aria-hidden={t.photo ? undefined : true}>
              {t.photo ? (
                // unoptimized: photo URLs come from the sheet and may be on any host
                <Image src={t.photo} alt={t.name} fill unoptimized sizes="(max-width: 900px) 100vw, 340px" className="object-cover" />
              ) : (
                <b className="absolute bottom-1 left-5 font-serif text-[150px]/none font-light opacity-90 transition-transform duration-800 ease-soft group-hover:-translate-y-2.5">
                  {t.initial}
                </b>
              )}
            </div>
            <h3 className="m-0 font-serif text-[26px]/8">{t.name}</h3>
            <span className={cn(eyebrow, "mt-1.5 mb-3.5 block")}>{t.role}</span>
            <p className="m-0 font-sans text-sm/[22px] text-ink-soft">{t.bio}</p>
            <Button asChild variant="link" size="link" className="mt-3.5">
              <Link href={`/book?teacher=${t.id}`}>Classes with {t.name.split(" ")[0]} →</Link>
            </Button>
          </div>
        ))}
      </div>
    </section>
  );
}
