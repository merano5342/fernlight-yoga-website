import { dateParts, MON } from "@/lib/schedule/format";

const LABELS = ["This week", "Next week"];

export function WeekSwitch({
  week,
  count,
  range,
  onWeek,
}: {
  week: number;
  count: number;
  range: [string, string];
  onWeek: (w: number) => void;
}) {
  const [a, b] = range.map(dateParts);
  return (
    <div className="weeks">
      <button type="button" className="wk arrow" aria-label="Previous week" disabled={week === 0} onClick={() => onWeek(week - 1)}>
        <span aria-hidden="true">←</span>
      </button>
      <span className="wlabel" data-testid="week-label" aria-live="polite">
        {LABELS[week] ?? `In ${week} weeks`}
      </span>
      <button type="button" className="wk arrow" aria-label="Next week" disabled={week >= count - 1} onClick={() => onWeek(week + 1)}>
        <span aria-hidden="true">→</span>
      </button>
      <span className="range">
        {a.day} {MON[a.month]} – {b.day} {MON[b.month]}
      </span>
    </div>
  );
}
