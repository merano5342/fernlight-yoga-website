import Image from "next/image";

/** Photo frame from the design (.ph). Without a src it shows the design's gradient placeholder. */
export function Photo({
  src,
  alt,
  sizes,
  priority = false,
}: {
  src?: string;
  alt: string;
  sizes: string;
  priority?: boolean;
}) {
  return (
    <div className="ph" role={src ? undefined : "img"} aria-label={src ? undefined : alt}>
      {src ? <Image src={src} alt={alt} fill sizes={sizes} priority={priority} /> : null}
    </div>
  );
}
