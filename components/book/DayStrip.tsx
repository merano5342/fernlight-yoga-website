import { dateParts, DOW, DOW_FULL, MON, MON_FULL } from "@/lib/schedule/format";

export function DayStrip({
  dates,
  offset,
  selected,
  counts,
  onPick,
}: {
  dates: string[];
  offset: number;
  selected: number;
  counts: number[];
  onPick: (index: number) => void;
}) {
  return (
    <div className="days" role="group" aria-label="Choose a day">
      {dates.map((d, i) => {
        const p = dateParts(d);
        return (
          <button
            key={d}
            type="button"
            className="day"
            aria-pressed={offset + i === selected}
            onClick={() => onPick(offset + i)}
          >
            <span className="dw">{DOW[p.dow]}</span>
            <span className="dn">{p.day}</span>
            <span className="dm">{MON[p.month]}</span>
            <span className="sr-only">
              {`, ${DOW_FULL[p.dow]} ${MON_FULL[p.month]} ${p.day}, ${counts[i]} ${counts[i] === 1 ? "class" : "classes"}`}
            </span>
            <span className="dots" aria-hidden="true">
              {Array.from({ length: counts[i] }, (_, k) => (
                <i className="dot" key={k} />
              ))}
            </span>
          </button>
        );
      })}
    </div>
  );
}
