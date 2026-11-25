import Link from "next/link";
import { SectionHeading } from "@/components/site/SectionHeading";
import type { Plan } from "@/lib/schedule/types";

export function Pricing({ plans }: { plans: Plan[] }) {
  return (
    <section className="wrap sec" id="pricing">
      <SectionHeading eyebrow="Pricing" line1="Simple," line2="honest pricing" />
      <div className="prices rv">
        {plans.map((p) => (
          <div className={p.featured ? "price hl" : "price"} key={p.name} data-testid="plan">
            <span className="tag">{p.tag ?? ""}</span>
            <h3>{p.name}</h3>
            <div className="amt">{p.price}</div>
            <p className="per">{p.per}</p>
            <ul>
              {p.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            {p.featured ? (
              <Link className="btn lt" href="/book" aria-label={`Choose ${p.name}`}>
                <span>Choose</span>
                <span aria-hidden="true">→</span>
              </Link>
            ) : (
              <Link className="go" href="/book" aria-label={`Choose ${p.name}`}>
                Choose →
              </Link>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
