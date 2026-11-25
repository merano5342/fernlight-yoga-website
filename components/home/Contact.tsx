import Link from "next/link";
import type { Studio } from "@/lib/schedule/types";

function MapIllustration() {
  return (
    <svg viewBox="0 0 560 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true" data-testid="map-illustration">
      <g fill="oklch(0.89 0.05 140)">
        <rect x="396" y="236" width="150" height="130" />
        <rect x="-10" y="150" width="86" height="92" />
        <rect x="226" y="10" width="64" height="52" />
      </g>
      <g fill="none" stroke="oklch(0.995 0.006 88)" strokeWidth="7" strokeLinecap="round">
        {[30, 94, 158, 222, 286, 350, 414, 478, 542].map((x) => (
          <path key={`v${x}`} d={`M${x} -10 V 410`} />
        ))}
        {[40, 96, 152, 208, 264, 320, 376].map((y) => (
          <path key={`h${y}`} d={`M-10 ${y} H 600`} />
        ))}
        <path d="M-10 330 L 600 120" strokeWidth="9" />
      </g>
      <path d="M-10 208 H 600" fill="none" stroke="oklch(0.88 0.03 85)" strokeWidth="12" />
      <text x="214" y="204" fontFamily="Fraunces, serif" fontSize="22" fill="oklch(0.38 0.06 150)">
        Denver
      </text>
      <text x="340" y="262" fontFamily="DM Sans, sans-serif" fontSize="10" letterSpacing="2" fill="oklch(0.46 0.03 140)">
        E COLFAX AVE
      </text>
      <text x="420" y="300" fontFamily="DM Sans, sans-serif" fontSize="10" letterSpacing="2" fill="oklch(0.38 0.06 150)">
        CITY PARK
      </text>
      <g transform="translate(300 150)">
        <path d="M0 0 C -14 -16 -16 -34 0 -38 C 16 -34 14 -16 0 0 Z" fill="oklch(0.38 0.055 150)" />
        <circle cx="0" cy="-24" r="5" fill="oklch(0.985 0.01 88)" />
      </g>
    </svg>
  );
}

export function Contact({ studio }: { studio: Studio }) {
  const cityLine = `${studio.city}, ${studio.region} ${studio.postalCode}`;
  return (
    <section className="contact" id="contact">
      <div className="wrap in">
        <div className="cwrap">
          <div>
            <span className="eyebrow">Visit us</span>
            <h2 className="big flat">Come say hello</h2>
            <div className="cinfo">
              <div>
                <span className="eyebrow">Address</span>
                <p>
                  {studio.street}
                  <br />
                  {cityLine}
                </p>
              </div>
              <div>
                <span className="eyebrow">Phone</span>
                <p>
                  <a className="plain" href={`tel:${studio.phone.replace(/[^\d+]/g, "")}`}>
                    {studio.phone}
                  </a>
                </p>
              </div>
              <div>
                <span className="eyebrow">Email</span>
                <p>
                  <a className="plain" href={`mailto:${studio.email}`}>
                    {studio.email}
                  </a>
                </p>
              </div>
              <div>
                <span className="eyebrow">Front desk hours</span>
                <p>
                  {studio.hours.map((h, i) => (
                    <span key={h.label}>
                      {i > 0 ? <br /> : null}
                      {h.label} {h.value}
                    </span>
                  ))}
                </p>
              </div>
            </div>
            <Link className="btn" href="/book">
              <span>Book your trial class</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="map">
            {studio.mapEmbedUrl ? (
              <iframe src={studio.mapEmbedUrl} loading="lazy" title={`Map to ${studio.name}`} referrerPolicy="no-referrer-when-downgrade" />
            ) : (
              <MapIllustration />
            )}
            <div className="mcard">
              <b>{studio.name}</b>
              <span>
                {studio.street}, {studio.city}, {studio.region}
              </span>
              <a className="go" href={studio.mapLink} target="_blank" rel="noopener noreferrer">
                Open in Maps →
              </a>
            </div>
          </div>
        </div>
        <p className="foot">
          © {new Date().getFullYear()} {studio.name} · {studio.city}
        </p>
      </div>
    </section>
  );
}
