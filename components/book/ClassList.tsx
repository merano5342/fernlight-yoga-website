import { ampm } from "@/components/site/styles";
import { Button } from "@/components/ui/button";
import { formatTime } from "@/lib/schedule/format";
import type { Session } from "@/lib/schedule/types";
import { cn } from "@/lib/utils";

const truncate = "block truncate";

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
      <p className="m-0 font-sans text-sm/[22px]" data-testid="class-list">
        No classes on this day. Try another date.
      </p>
    );
  }
  return (
    <div className="flex flex-col gap-0.5" data-testid="class-list">
      {sessions.map((s, i) => {
        const t = formatTime(s.time);
        const left = spots === null ? null : (spots[s.id] ?? 0);
        const status = s.started ? "Started" : left === null ? "" : left === 0 ? "Full" : `${left} ${left === 1 ? "spot" : "spots"} left`;
        return (
          <Button
            key={s.id}
            type="button"
            variant="choice"
            className={cn(
              "group grid w-full grid-cols-[78px_minmax(0,1fr)_128px_92px_22px] items-center gap-4 px-3.5 py-4 text-left font-normal *:min-w-0 focus-visible:outline-offset-2",
              "max-tab:grid-cols-[72px_minmax(0,1fr)_22px]",
              alternate ? "animate-lift-b" : "animate-lift-a",
            )}
            style={{ animationDelay: `${i * 70}ms` }}
            aria-pressed={s.id === selectedId}
            disabled={s.started || left === 0}
            onClick={() => onPick(s.id)}
          >
            <span className="font-serif text-2xl/none whitespace-nowrap">
              {t.time}
              <small className={cn(ampm, "ml-[3px] text-[11px]/none")}>{t.ampm}</small>
            </span>
            <span>
              <span className={cn(truncate, "font-serif text-[19px]/[26px]")}>{s.type.name}</span>
              <span className={cn(truncate, "font-sans text-[13px]/[18px] text-ink-soft")}>with {s.teacher.name.split(" ")[0]}</span>
            </span>
            <span className="truncate font-sans text-[13px]/[18px] text-ink-soft max-tab:hidden">
              {s.type.minutes} min · {s.type.levelLabel}
            </span>
            <span className="font-sans text-[13px]/[18px] font-medium whitespace-nowrap max-tab:hidden">{status}</span>
            <span className="grid size-5 place-items-center bg-transparent text-transparent transition-colors duration-500 group-aria-pressed:bg-fern group-aria-pressed:text-paper-raised" aria-hidden="true">
              <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M2 6.5l2.5 2.5L10 3.5" />
              </svg>
            </span>
          </Button>
        );
      })}
    </div>
  );
}
