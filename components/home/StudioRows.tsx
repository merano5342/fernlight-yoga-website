import { Photo } from "@/components/site/Photo";
import { SectionHeading } from "@/components/site/SectionHeading";
import { fill, photos, steps, studioRows } from "@/lib/data/content";

export function StudioRows({ capacity }: { capacity: number }) {
  return (
    <section className="wrap sec" id="studio">
      <SectionHeading eyebrow="Inside the studio" line1="What a class" line2="looks like" />
      {studioRows.map((r) => (
        <div className={r.flip ? "er flip" : "er"} key={r.t1}>
          <Photo src={photos[r.photo]} alt={r.alt} sizes="(max-width: 900px) 100vw, 630px" />
          <h2>
            {r.t1}
            <em>{r.t2}</em>
          </h2>
          <div className="tx">
            <span className="eyebrow">{r.eyebrow}</span>
            <p>{fill(r.text, capacity)}</p>
          </div>
        </div>
      ))}
      <div className="steps rv">
        {steps.map((s) => (
          <div className="step" key={s.n}>
            <b>{s.n}</b>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
