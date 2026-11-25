import { SectionHeading } from "@/components/site/SectionHeading";
import { section, wrap } from "@/components/site/styles";
import { faqs, fill } from "@/lib/data/content";
import { cn } from "@/lib/utils";

export function Faq({ capacity }: { capacity: number }) {
  return (
    <section className={cn(wrap, section)} id="faq">
      <div className="grid grid-cols-12 items-start gap-x-6 max-tab:block">
        <SectionHeading className="col-span-5 m-0" eyebrow="FAQ" line1="Good" line2="to know" />
        <div className="reveal col-span-7 max-tab:mt-7">
          {faqs.map((f, i) => (
            <details className="group relative open:bg-linear-90 open:from-paper-sunk open:to-transparent" key={f.q} open={i === 0}>
              <summary
                className={cn(
                  "relative isolate flex cursor-pointer list-none items-center justify-between gap-6 overflow-hidden px-[18px] py-5 font-serif text-[21px]/7 [&::-webkit-details-marker]:hidden *:relative *:z-1",
                  // hover wash behind the question
                  "before:absolute before:inset-0 before:-z-1 before:bg-linear-90 before:from-paper-sunk before:to-sand before:opacity-0 before:transition-opacity before:duration-600 before:content-[''] hover:before:opacity-100",
                  // + / − sign
                  "after:relative after:z-1 after:flex-none after:font-sans after:text-[28px]/none after:font-light after:text-fern after:transition-transform after:duration-[400ms] after:content-['+'] group-open:after:content-['−']",
                )}
              >
                <span>{f.q}</span>
              </summary>
              <p className="m-0 max-w-[56ch] px-[18px] pb-[22px] font-sans text-[15px]/[25px] text-ink-soft">{fill(f.a, capacity)}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
