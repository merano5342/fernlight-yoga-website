import Link from "next/link";
import { SectionHeading } from "@/components/site/SectionHeading";
import { section, wrap } from "@/components/site/styles";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { Plan } from "@/lib/schedule/types";
import { cn } from "@/lib/utils";

export function Pricing({ plans }: { plans: Plan[] }) {
  return (
    <section className={cn(wrap, section)} id="pricing">
      <SectionHeading eyebrow="Pricing" line1="Simple," line2="honest pricing" eyebrowClassName="text-brick-text" />
      <div className="reveal grid grid-cols-4 items-stretch gap-2 max-desk:grid-cols-2 max-tab:grid-cols-1">
        {plans.map((p) => {
          const hl = p.featured;
          return (
            <Card variant={hl ? "featured" : "price"} className="flex flex-col px-6 pt-[30px] pb-[26px]" key={p.name} data-testid="plan">
              <span
                className={cn(
                  "mb-3.5 min-h-4 font-sans text-[11px]/4 font-medium tracking-[.2em] uppercase",
                  hl ? "text-forest-ink opacity-90" : "text-wheat",
                )}
              >
                {p.tag ?? ""}
              </span>
              <h3 className="m-0 font-serif text-[22px]/7">{p.name}</h3>
              <div className={cn("mt-4 mb-1 font-serif text-[60px]/none font-light tracking-[-.02em]", hl ? "text-forest-ink" : "text-brick-text")}>
                {p.price}
              </div>
              <p className={cn("mt-0 mb-5 font-sans text-sm/5", hl ? "text-forest-ink opacity-85" : "text-ink-soft")}>{p.per}</p>
              <ul className="m-0 mb-7 flex-1 list-none p-0">
                {p.features.map((f) => (
                  <li className="py-1.5 font-sans text-sm/5" key={f}>
                    {f}
                  </li>
                ))}
              </ul>
              {hl ? (
                <Button asChild variant="light">
                  <Link href="/book" aria-label={`Choose ${p.name}`}>
                    <span>Choose</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </Button>
              ) : (
                <Button asChild variant="link" size="link" className="text-brick-text hover:text-[oklch(0.36_0.07_33)]">
                  <Link href="/book" aria-label={`Choose ${p.name}`}>
                    Choose →
                  </Link>
                </Button>
              )}
            </Card>
          );
        })}
      </div>
    </section>
  );
}
