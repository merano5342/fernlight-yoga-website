import Image from "next/image";
import Link from "next/link";
import { SectionHeading } from "@/components/site/SectionHeading";
import type { Teacher } from "@/lib/schedule/types";

export function Teachers({ teachers }: { teachers: Record<string, Teacher> }) {
  return (
    <section className="wrap sec" id="teachers">
      <SectionHeading eyebrow="Meet the teachers" line1="Guides" line2="who care" />
      <div className="teachers rv">
        {Object.values(teachers).map((t) => (
          <div className="tc" key={t.id}>
            <div className={`blk b-${t.tone}`} aria-hidden={t.photo ? undefined : true}>
              {t.photo ? (
                // unoptimized: photo URLs come from the sheet and may be on any host
                <Image src={t.photo} alt={t.name} fill unoptimized sizes="(max-width: 900px) 100vw, 340px" style={{ objectFit: "cover" }} />
              ) : (
                <b>{t.initial}</b>
              )}
            </div>
            <h3>{t.name}</h3>
            <span className="eyebrow">{t.role}</span>
            <p>{t.bio}</p>
            <Link className="go tlink" href={`/book?teacher=${t.id}`}>
              Classes with {t.name.split(" ")[0]} →
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}
