import { SectionHeading } from "@/components/site/SectionHeading";
import { about, fill } from "@/lib/data/content";

export function About({ capacity, classesPerWeek, intro }: { capacity: number; classesPerWeek: number; intro?: { price: string; per: string } }) {
  return (
    <section className="wrap sec" id="about">
      <div className="about">
        <SectionHeading eyebrow="About the studio" line1="Yoga that meets you" line2="where you are" />
        <p className="lede rv">{fill(about.lede, capacity)}</p>
      </div>
      <div className="vals rv">
        {about.values.map((v) => (
          <div className="val" key={v.title}>
            <h3>{v.title}</h3>
            <p>{v.text}</p>
          </div>
        ))}
      </div>
      <div className="stats rv">
        <div className="stat">
          <b>{capacity}</b>
          <span>students max per class</span>
        </div>
        <div className="stat">
          <b>{classesPerWeek}</b>
          <span>classes every week</span>
        </div>
        {intro ? (
          <div className="stat">
            <b>{intro.price}</b>
            <span>{intro.per.toLowerCase()}</span>
          </div>
        ) : null}
      </div>
    </section>
  );
}
