import { dateParts, MON } from "@/lib/schedule/format";

export function WeekSwitch({ week, range, onWeek }: { week: 0 | 1; range: [string, string]; onWeek: (w: 0 | 1) => void }) {
  const [a, b] = range.map(dateParts);
  return (
    <div className="weeks" role="group" aria-label="Choose a week">
      {(["This week", "Next week"] as const).map((label, i) => (
        <button key={label} type="button" className="wk" aria-pressed={week === i} onClick={() => onWeek(i as 0 | 1)}>
          <span>{label}</span>
        </button>
      ))}
      <span className="range">
        {a.day} {MON[a.month]} – {b.day} {MON[b.month]}
      </span>
    </div>
  );
}
