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
    <div className="days" role="group" aria-label="Choose a day">
      {dates.map((d) => {
        const p = dateParts(d);
        return (
          <button
            key={d}
            type="button"
            className="day"
            aria-pressed={d === selected}
            disabled={!bookable.has(d)}
            onClick={() => onPick(d)}
          >
            <span className="dw">{DOW[p.dow]}</span>
            <span className="dn">{p.day}</span>
            <span className="dm">{MON[p.month]}</span>
            <span className="sr-only">{`, ${DOW_FULL[p.dow]} ${MON_FULL[p.month]} ${p.day}`}</span>
          </button>
        );
      })}
    </div>
  );
}
