import Link from "next/link";
import type { Studio } from "@/lib/schedule/types";

/** Google Maps embed: the sheet's embed URL if set, otherwise built from the address (no API key needed). */
export function mapEmbedSrc(studio: Studio): string {
  if (studio.mapEmbedUrl) return studio.mapEmbedUrl;
  const address = `${studio.street}, ${studio.city}, ${studio.region} ${studio.postalCode}`;
  return `https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`;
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
            <iframe src={mapEmbedSrc(studio)} loading="lazy" title={`Map to ${studio.name}`} referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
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
