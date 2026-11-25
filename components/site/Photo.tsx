import Image from "next/image";
import { cn } from "@/lib/utils";

/** Photo frame from the design. Without a src it shows the design's gradient placeholder. */
export function Photo({
  src,
  alt,
  sizes,
  priority = false,
  className,
}: {
  src?: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  /** Size and placement of the frame. */
  className?: string;
}) {
  return (
    <div
      className={cn("group relative overflow-hidden bg-linear-150 from-[oklch(0.88_0.05_130)] to-[oklch(0.93_0.04_90)]", className)}
      role={src ? undefined : "img"}
      aria-label={src ? undefined : alt}
    >
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className="block animate-settle object-cover transition-transform duration-[1.6s] ease-soft group-hover:scale-[1.04]"
        />
      ) : null}
    </div>
  );
}
