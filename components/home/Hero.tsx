import Link from "next/link";
import { Photo } from "@/components/site/Photo";
import { hero, photos } from "@/lib/data/content";
import type { Studio } from "@/lib/schedule/types";

export function Hero({ studio }: { studio: Studio }) {
  return (
    <section className="wrap" id="top">
      <div className="hero">
        <span className="eyebrow by">{hero.eyebrow}</span>
        <h1>
          Fernlight<em>Yoga Studio</em>
        </h1>
        <Photo src={photos.studioRoom} alt={hero.alt} sizes="(max-width: 900px) 100vw, 640px" priority />
        <div className="intro">
          <p>{studio.tagline}</p>
          <div className="cta">
            <Link className="btn" href="/book">
              <span>Book your trial class</span>
              <span aria-hidden="true">→</span>
            </Link>
            <a className="go" href="#schedule">
              View schedule
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
