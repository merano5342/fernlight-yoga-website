import { SectionHeading } from "@/components/site/SectionHeading";
import { faqs, fill } from "@/lib/data/content";

export function Faq({ capacity }: { capacity: number }) {
  return (
    <section className="wrap sec" id="faq">
      <div className="faq">
        <SectionHeading eyebrow="FAQ" line1="Good" line2="to know" />
        <div className="acc rv">
          {faqs.map((f, i) => (
            <details key={f.q} open={i === 0}>
              <summary>
                <span>{f.q}</span>
              </summary>
              <p>{fill(f.a, capacity)}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
