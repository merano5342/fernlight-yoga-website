import Link from "next/link";
import { SectionHeading } from "@/components/site/SectionHeading";
import { ClassGlyph, GLYPH_CLASS } from "./ClassGlyph";
import type { ClassType } from "@/lib/schedule/types";

const WORDS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];

export function ClassCards({ classTypes }: { classTypes: Record<string, ClassType> }) {
  const types = Object.values(classTypes);
  return (
    <section className="wrap sec" id="classes">
      <SectionHeading eyebrow="Class types" line1={`${WORDS[types.length] ?? types.length} ways`} line2="to practice" />
      <div className="prac rv">
        {types.map((c, i) => (
          <Link className={`pr ${GLYPH_CLASS[c.id] ?? ""}`} href={`/book?type=${c.id}`} key={c.id}>
            <div className="hd">
              <b>{String(i + 1).padStart(2, "0")}</b>
              <ClassGlyph type={c.id} />
            </div>
            <h3>{c.name}</h3>
            <p>{c.blurb}</p>
            <small>
              {c.minutes} min · {c.levelLabel}
            </small>
          </Link>
        ))}
      </div>
    </section>
  );
}
