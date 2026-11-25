import { Button } from "@/components/ui/button";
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
    <div className="mb-3 flex items-center gap-2 max-phone:flex-wrap">
      <Button type="button" variant="ghost" size="arrow" aria-label="Previous week" disabled={week === 0} onClick={() => onWeek(week - 1)}>
        <span aria-hidden="true">←</span>
      </Button>
      <span className="min-w-[92px] text-center font-sans text-sm/none font-medium text-ink" data-testid="week-label" aria-live="polite">
        {LABELS[week] ?? `In ${week} weeks`}
      </span>
      <Button type="button" variant="ghost" size="arrow" aria-label="Next week" disabled={week >= count - 1} onClick={() => onWeek(week + 1)}>
        <span aria-hidden="true">→</span>
      </Button>
      <span className="ml-auto font-sans text-[13px]/4 text-ink-soft max-phone:ml-0 max-phone:w-full">
        {a.day} {MON[a.month]} – {b.day} {MON[b.month]}
      </span>
    </div>
  );
}
