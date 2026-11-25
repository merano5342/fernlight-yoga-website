"use client";

import Link from "next/link";
import { useState } from "react";
import { useNow } from "@/hooks/use-now";
import { SectionHeading } from "@/components/site/SectionHeading";
import { ampm, eyebrow, section, wrap } from "@/components/site/styles";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { addDays, denverToday } from "@/lib/schedule/expand";
import { DOW, DOW_FULL, dateParts, formatTime } from "@/lib/schedule/format";
import type { ClassType, Session } from "@/lib/schedule/types";

const firstName = (name: string) => name.split(" ")[0];

/** A class in the week view (a link, or a plain tile once it has started). */
const weekCard = "mb-1.5 block animate-rise-a p-3 text-ink no-underline *:block";
const note = "mt-5 mb-0 font-sans text-[13px]/5 text-ink-soft";

export function durationNote(classTypes: Record<string, ClassType>): string {
  const types = Object.values(classTypes);
  if (types.length === 0) return "";
  const counts = new Map<number, number>();
  for (const t of types) counts.set(t.minutes, (counts.get(t.minutes) ?? 0) + 1);
  const common = [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0];
  const others = types.filter((t) => t.minutes !== common);
  if (others.length === 0) return `All classes are ${common} minutes.`;
  return `All classes are ${common} minutes except ${others.map((t) => `${t.name} (${t.minutes} minutes)`).join(", ")}.`;
}

export function Schedule({
  sessions,
  today,
  classTypes,
}: {
  sessions: Session[];
  today: string;
  classTypes: Record<string, ClassType>;
}) {
  const [view, setView] = useState<"day" | "week">("day");
  const [day, setDay] = useState(0);
  // The page is cached for up to a minute (and served stale after idle), so after mount
  // re-derive "today" and "started" from the visitor's clock, always in Denver time.
  const now = useNow();
  const liveToday = now && denverToday(now) > today ? denverToday(now) : today;
  const dates = Array.from({ length: 7 }, (_, i) => addDays(liveToday, i));
  const isStarted = (s: Session) => (now ? new Date(s.startsAt).getTime() <= now.getTime() : s.started);
  const onDate = (d: string) => sessions.filter((s) => s.date === d).map((s) => ({ ...s, started: isStarted(s) }));
  const daySessions = onDate(dates[day]);

  return (
    <section className={cn(wrap, section)} id="schedule">
      <SectionHeading eyebrow="Weekly schedule" line1="Find a class" line2="that fits your week" />
      <div className="mb-6 flex min-h-[42px] items-center justify-between gap-4 max-tab:flex-wrap max-tab:items-start">
        {view === "day" ? (
          <div
            className="m-0 flex flex-wrap gap-1.5 max-tab:max-w-[calc(100%-100px)] max-tab:flex-nowrap max-tab:overflow-x-auto max-tab:[scrollbar-width:none]"
            role="tablist"
            aria-label="Day"
          >
            {dates.map((d, i) => (
              <Button
                key={d}
                type="button"
                variant="toggle"
                size="tab"
                className="max-tab:flex-none"
                role="tab"
                aria-selected={i === day}
                aria-controls="schedule-day"
                onClick={() => setDay(i)}
              >
                <span>{i === 0 ? "Today" : DOW_FULL[dateParts(d).dow]}</span>
              </Button>
            ))}
          </div>
        ) : (
          <span className="font-sans text-sm/5 text-ink-soft">The whole week at a glance</span>
        )}
        <div className="flex gap-1.5" role="group" aria-label="Schedule view">
          <Button type="button" variant="toggle" size="icon" className="text-ink-soft" aria-label="Day view" aria-pressed={view === "day"} onClick={() => setView("day")}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
              <path d="M3 5h14" />
              <path d="M3 10h14" />
              <path d="M3 15h9" />
            </svg>
          </Button>
          <Button type="button" variant="toggle" size="icon" className="text-ink-soft" aria-label="Week view" aria-pressed={view === "week"} onClick={() => setView("week")}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
              <rect x="3" y="3" width="3" height="14" />
              <rect x="8.5" y="3" width="3" height="14" />
              <rect x="14" y="3" width="3" height="14" />
            </svg>
          </Button>
        </div>
      </div>

      {view === "day" ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-3" id="schedule-day" role="tabpanel" key={day}>
          {daySessions.length === 0 ? <p className={note}>No classes on this day.</p> : null}
          {daySessions.map((s, i) => {
            const t = formatTime(s.time);
            return (
              <Card variant="slot" className={cn("px-5 pt-[22px] pb-5", day % 2 === 0 ? "animate-rise-a" : "animate-rise-b")} style={{ animationDelay: `${i * 80}ms` }} key={s.id} data-testid="slot">
                <div className="font-serif text-[34px]/none">
                  {t.time}
                  <small className={cn(ampm, "ml-1.5 text-xs/none")}>{t.ampm}</small>
                </div>
                <h3 className="mt-3.5 mb-0.5 truncate font-serif text-xl/[26px]">{s.type.name}</h3>
                <p className="mt-0 mb-4 font-sans text-[13px]/5 text-ink-soft">
                  with {firstName(s.teacher.name)} · {s.type.minutes} min
                </p>
                {s.started ? (
                  <span className="font-sans text-sm/none font-medium text-ink-soft opacity-70">Already started</span>
                ) : (
                  <Button asChild variant="link" size="link">
                    <Link href={`/book?class=${s.id}`}>Book this class →</Link>
                  </Button>
                )}
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-7 gap-2 max-tab:grid-cols-[repeat(7,minmax(132px,1fr))] max-tab:overflow-x-auto max-tab:pb-1.5">
          {dates.map((d, ci) => {
            const p = dateParts(d);
            return (
              <div key={d} data-testid="week-col">
                <span className={cn(eyebrow, "mb-2.5 ml-0.5 block")}>
                  {DOW[p.dow]} {p.day}
                </span>
                {onDate(d).map((s, i) => {
                  const t = formatTime(s.time);
                  const body = (
                    <>
                      <b className="font-serif text-xl/none font-normal">
                        {t.time}
                        <small className={cn(ampm, "ml-[3px] text-[10px]/none")}>{t.ampm}</small>
                      </b>
                      <span className="mt-2 truncate font-sans text-[13px]/[18px]">{s.type.name}</span>
                      <span className="truncate font-sans text-xs/4 text-ink-soft">
                        {firstName(s.teacher.name)} · {s.type.minutes} min
                      </span>
                    </>
                  );
                  const style = { animationDelay: `${ci * 60 + i * 50}ms` };
                  return s.started ? (
                    <Card variant="slot" className={cn(weekCard, "opacity-55")} style={style} key={s.id}>
                      {body}
                    </Card>
                  ) : (
                    <Card asChild variant="slot" className={cn(weekCard, "focus-visible:outline-offset-2")} style={style} key={s.id}>
                      <Link href={`/book?class=${s.id}`} aria-label={`Book ${s.type.name}, ${DOW_FULL[p.dow]} ${t.time} ${t.ampm}`}>
                        {body}
                      </Link>
                    </Card>
                  );
                })}
              </div>
            );
          })}
        </div>
      )}
      <p className={note}>{durationNote(classTypes)}</p>
    </section>
  );
}
