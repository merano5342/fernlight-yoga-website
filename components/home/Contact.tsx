import Link from "next/link";
import { eyebrow, wrap } from "@/components/site/styles";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { Studio } from "@/lib/schedule/types";
import { cn } from "@/lib/utils";

const infoText = "mt-1.5 mb-0 font-sans text-base/6 text-ink";
const plainLink = "text-inherit no-underline transition-colors duration-500 hover:text-fern";

/** Google Maps embed: the sheet's embed URL if set, otherwise built from the address (no API key needed). */
export function mapEmbedSrc(studio: Studio): string {
  if (studio.mapEmbedUrl) return studio.mapEmbedUrl;
  const address = `${studio.street}, ${studio.city}, ${studio.region} ${studio.postalCode}`;
  return `https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`;
}

export function Contact({ studio }: { studio: Studio }) {
  const cityLine = `${studio.city}, ${studio.region} ${studio.postalCode}`;
  return (
    <section className="mt-[120px] bg-[linear-gradient(180deg,oklch(0.97_0.022_90),oklch(0.95_0.035_88))] text-ink max-tab:mt-20" id="contact">
      <div className={cn(wrap, "pt-24 pb-10 max-tab:pt-16")}>
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] items-center gap-16 max-tab:grid-cols-1">
          <div>
            <span className={eyebrow}>Visit us</span>
            <h2 className="mt-3.5 mb-10 font-serif text-[60px]/none font-light tracking-[-.02em] text-ink">Come say hello</h2>
            <div className="mb-10 flex flex-col gap-[22px]">
              <div>
                <span className={eyebrow}>Address</span>
                <p className={infoText}>
                  {studio.street}
                  <br />
                  {cityLine}
                </p>
              </div>
              <div>
                <span className={eyebrow}>Phone</span>
                <p className={infoText}>
                  <a className={plainLink} href={`tel:${studio.phone.replace(/[^\d+]/g, "")}`}>
                    {studio.phone}
                  </a>
                </p>
              </div>
              <div>
                <span className={eyebrow}>Email</span>
                <p className={infoText}>
                  <a className={plainLink} href={`mailto:${studio.email}`}>
                    {studio.email}
                  </a>
                </p>
              </div>
              <div>
                <span className={eyebrow}>Front desk hours</span>
                <p className={infoText}>
                  {studio.hours.map((h, i) => (
                    <span key={h.label}>
                      {i > 0 ? <br /> : null}
                      {h.label} {h.value}
                    </span>
                  ))}
                </p>
              </div>
            </div>
            <Button asChild>
              <Link href="/book">
                <span>Book your trial class</span>
                <span aria-hidden="true">→</span>
              </Link>
            </Button>
          </div>
          <div className="relative h-[400px] overflow-hidden bg-[oklch(0.945_0.025_92)] max-tab:h-[300px]">
            <iframe className="absolute inset-0 size-full border-0" src={mapEmbedSrc(studio)} loading="lazy" title={`Map to ${studio.name}`} referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
            <Card variant="raised" className="absolute top-4 left-4 z-2 max-w-[230px] px-[18px] py-3.5">
              <b className="block font-sans text-sm/5 font-medium">{studio.name}</b>
              <span className="mb-2.5 block font-sans text-xs/[18px] text-ink-soft">
                {studio.street}, {studio.city}, {studio.region}
              </span>
              <Button asChild variant="link" size="link">
                <a href={studio.mapLink} target="_blank" rel="noopener noreferrer">
                  Open in Maps →
                </a>
              </Button>
            </Card>
          </div>
        </div>
        <p className="mt-[72px] mb-0 font-sans text-[13px]/5 text-ink-soft">
          © {new Date().getFullYear()} {studio.name} · {studio.city}
        </p>
      </div>
    </section>
  );
}
