import { eyebrow } from "@/components/site/styles";
import { cn } from "@/lib/utils";

/** Heading of a booking step ("1 Choose a day"), styled as an eyebrow. */
export const stepHeading = cn(eyebrow, "mt-0 mb-3.5 scroll-mt-4 leading-[22px]");

/** The filled square with the step number. */
export function StepNumber({ n }: { n: number }) {
  return (
    <b className="mr-2 inline-grid size-[22px] place-items-center bg-fern align-middle font-sans text-[11px]/none font-medium tracking-normal text-paper-raised">
      {n}
    </b>
  );
}
