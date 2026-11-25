import { SectionHeading } from "@/components/site/SectionHeading";
import { section, wrap } from "@/components/site/styles";
import { Card } from "@/components/ui/card";
import { about, fill } from "@/lib/data/content";
import { cn } from "@/lib/utils";

export function About({ capacity, classesPerWeek, intro }: { capacity: number; classesPerWeek: number; intro?: { price: string; per: string } }) {
  const stats = [
    { value: capacity, label: "students max per class" },
    { value: classesPerWeek, label: "classes every week" },
    ...(intro ? [{ value: intro.price, label: intro.per.toLowerCase() }] : []),
  ];
  return (
    <section className={cn(wrap, section)} id="about">
      <div className="grid grid-cols-12 items-end gap-x-6 max-tab:block">
        <SectionHeading className="col-span-7 m-0" eyebrow="About the studio" line1="Yoga that meets you" line2="where you are" />
        <p className="reveal col-span-5 m-0 pb-2 font-sans text-[17px]/7 text-ink-soft max-tab:mt-5 max-tab:p-0">{fill(about.lede, capacity)}</p>
      </div>
      <div className="reveal mt-14 grid grid-cols-3 gap-2 max-tab:grid-cols-1">
        {about.values.map((v) => (
          <Card className="px-6 pt-[26px] pb-7" key={v.title}>
            <h3 className="mb-2 font-serif text-[22px]/7">{v.title}</h3>
            <p className="m-0 font-sans text-sm/[22px] text-ink-soft">{v.text}</p>
          </Card>
        ))}
      </div>
      <div className="reveal mt-16 grid grid-cols-3 gap-6 max-tab:gap-3">
        {stats.map((s) => (
          <div key={s.label}>
            <b className="block font-serif text-[88px]/none font-light tracking-[-.02em] text-fern max-tab:text-[52px] max-phone:text-[40px]">{s.value}</b>
            <span className="font-sans text-sm/5 text-ink-soft">{s.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
