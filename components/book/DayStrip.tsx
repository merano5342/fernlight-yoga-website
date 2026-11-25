import { Button } from "@/components/ui/button";
import { dateParts, DOW, DOW_FULL, MON, MON_FULL } from "@/lib/schedule/format";

export function DayStrip({
  dates,
  bookable,
  selected,
  onPick,
}: {
  /** Seven dates, Monday to Sunday. */
  dates: string[];
  /** Dates inside the booking window; others are shown but disabled. */
  bookable: Set<string>;
  selected: string;
  onPick: (date: string) => void;
}) {
  return (
    <div className="mb-10 grid grid-cols-7 gap-1.5 max-tab:grid-cols-[repeat(7,minmax(56px,1fr))] max-tab:overflow-x-auto max-tab:[scrollbar-width:none]" role="group" aria-label="Choose a day">
      {dates.map((d) => {
        const p = dateParts(d);
        return (
          <Button
            key={d}
            type="button"
            variant="toggle"
            className="flex flex-col items-start gap-0.5 px-3 pt-3.5 pb-3 text-left focus-visible:outline-offset-2"
            aria-pressed={d === selected}
            disabled={!bookable.has(d)}
            onClick={() => onPick(d)}
          >
            <span className="font-sans text-[11px]/4 font-medium tracking-[.18em] uppercase opacity-75">{DOW[p.dow]}</span>
            <span className="font-serif text-[28px]/[1.1] font-normal">{p.day}</span>
            <span className="font-sans text-xs/4 font-normal opacity-75">{MON[p.month]}</span>
            <span className="sr-only">{`, ${DOW_FULL[p.dow]} ${MON_FULL[p.month]} ${p.day}`}</span>
          </Button>
        );
      })}
    </div>
  );
}
