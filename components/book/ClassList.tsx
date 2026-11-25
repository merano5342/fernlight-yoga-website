import { formatTime } from "@/lib/schedule/format";
import type { Session } from "@/lib/schedule/types";

export function ClassList({
  sessions,
  spots,
  selectedId,
  alternate,
  onPick,
}: {
  sessions: Session[];
  spots: Record<string, number> | null;
  selectedId: string | null;
  alternate: boolean;
  onPick: (id: string) => void;
}) {
  if (sessions.length === 0) {
    return (
      <p className="empty" data-testid="class-list">
        No classes on this day. Try another date.
      </p>
    );
  }
  return (
    <div className="list" data-testid="class-list">
      {sessions.map((s, i) => {
        const t = formatTime(s.time);
        const left = spots === null ? null : (spots[s.id] ?? 0);
        const status = s.started ? "Started" : left === null ? "" : left === 0 ? "Full" : `${left} ${left === 1 ? "spot" : "spots"} left`;
        return (
          <button
            key={s.id}
            type="button"
            className={`row ${alternate ? "rowB" : "rowA"}`}
            style={{ animationDelay: `${i * 70}ms` }}
            aria-pressed={s.id === selectedId}
            disabled={s.started || left === 0}
            onClick={() => onPick(s.id)}
          >
            <span className="time">
              {t.time}
              <small>{t.ampm}</small>
            </span>
            <span>
              <span className="nm cname">{s.type.name}</span>
              <span className="nm cwho">with {s.teacher.name.split(" ")[0]}</span>
            </span>
            <span className="c3 meta">
              {s.type.minutes} min · {s.type.levelLabel}
              <span className="pips" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((n) => (
                  <i key={n} className={n <= s.type.level ? "pip on" : "pip"} />
                ))}
              </span>
            </span>
            <span className="c4 spots">{status}</span>
            <span className="tick" aria-hidden="true">
              <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M2 6.5l2.5 2.5L10 3.5" />
              </svg>
            </span>
          </button>
        );
      })}
    </div>
  );
}
