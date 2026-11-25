import { eyebrow as eyebrowClass } from "@/components/site/styles";
import { cn } from "@/lib/utils";

/** Big two-line serif heading; the second line is bolder and indented. */
export const bigHeading =
  "mt-3.5 font-serif text-[60px]/[.98] font-light tracking-[-.02em] text-ink max-tab:text-[44px] max-phone:text-[38px]";
export const bigHeadingLine2 = "block font-normal not-italic ml-14 max-tab:ml-7";

export function SectionHeading({
  eyebrow,
  line1,
  line2,
  className,
  eyebrowClassName,
}: {
  eyebrow: string;
  line1: string;
  line2: string;
  /** Extra classes for the wrapper, merged over the default spacing. */
  className?: string;
  /** Extra classes for the eyebrow, e.g. a section colour. */
  eyebrowClassName?: string;
}) {
  return (
    <div className={cn("reveal mb-12", className)}>
      <span className={cn(eyebrowClass, eyebrowClassName)}>{eyebrow}</span>
      <h2 className={cn(bigHeading, "mb-0")}>
        {line1}
        <em className={bigHeadingLine2}>{line2}</em>
      </h2>
    </div>
  );
}
