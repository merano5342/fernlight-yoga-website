import { quotes } from "@/lib/data/content";

export function KindWords() {
  return (
    <section className="proof" id="proof" aria-label="Kind words">
      <div className="wrap in">
        <span className="eyebrow">Kind words</span>
        <div className="quotes">
          {quotes.map((q) => (
            <blockquote className="quote" key={q.cite}>
              “{q.text}”<cite>{q.cite}</cite>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
