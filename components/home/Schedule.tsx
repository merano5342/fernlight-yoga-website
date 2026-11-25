"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { SectionHeading } from "@/components/site/SectionHeading";
import { addDays, denverToday } from "@/lib/schedule/expand";
import { DOW, DOW_FULL, dateParts, formatTime } from "@/lib/schedule/format";
import type { ClassType, Session } from "@/lib/schedule/types";

const firstName = (name: string) => name.split(" ")[0];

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
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);
  const liveToday = now && denverToday(now) > today ? denverToday(now) : today;
  const dates = Array.from({ length: 7 }, (_, i) => addDays(liveToday, i));
  const isStarted = (s: Session) => (now ? new Date(s.startsAt).getTime() <= now.getTime() : s.started);
  const onDate = (d: string) => sessions.filter((s) => s.date === d).map((s) => ({ ...s, started: isStarted(s) }));
  const daySessions = onDate(dates[day]);

  return (
    <section className="wrap sec" id="schedule">
      <SectionHeading eyebrow="Weekly schedule" line1="Find a class" line2="that fits your week" />
      <div className="bar">
        {view === "day" ? (
          <div className="tabs" role="tablist" aria-label="Day">
            {dates.map((d, i) => (
              <button
                key={d}
                type="button"
                className="tab"
                role="tab"
                aria-selected={i === day}
                aria-controls="schedule-day"
                onClick={() => setDay(i)}
              >
                <span>{i === 0 ? "Today" : DOW_FULL[dateParts(d).dow]}</span>
              </button>
            ))}
          </div>
        ) : (
          <span className="cap">The whole week at a glance</span>
        )}
        <div className="vt" role="group" aria-label="Schedule view">
          <button type="button" className="vb" aria-label="Day view" aria-pressed={view === "day"} onClick={() => setView("day")}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
              <path d="M3 5h14" />
              <path d="M3 10h14" />
              <path d="M3 15h9" />
            </svg>
          </button>
          <button type="button" className="vb" aria-label="Week view" aria-pressed={view === "week"} onClick={() => setView("week")}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
              <rect x="3" y="3" width="3" height="14" />
              <rect x="8.5" y="3" width="3" height="14" />
              <rect x="14" y="3" width="3" height="14" />
            </svg>
          </button>
        </div>
      </div>

      {view === "day" ? (
        <div className="slots" id="schedule-day" role="tabpanel" key={day}>
          {daySessions.length === 0 ? <p className="note">No classes on this day.</p> : null}
          {daySessions.map((s, i) => {
            const t = formatTime(s.time);
            return (
              <div className={`slot ${day % 2 === 0 ? "slotA" : "slotB"}`} style={{ animationDelay: `${i * 80}ms` }} key={s.id} data-testid="slot">
                <div className="t">
                  {t.time}
                  <small>{t.ampm}</small>
                </div>
                <h3>{s.type.name}</h3>
                <p>
                  with {firstName(s.teacher.name)} · {s.type.minutes} min
                </p>
                {s.started ? (
                  <span className="go done">Already started</span>
                ) : (
                  <Link className="go" href={`/book?class=${s.id}`}>
                    Book this class →
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="wk">
          {dates.map((d, ci) => {
            const p = dateParts(d);
            return (
              <div className="wc" key={d} data-testid="week-col">
                <span className="eyebrow dh">
                  {DOW[p.dow]} {p.day}
                </span>
                {onDate(d).map((s, i) => {
                  const t = formatTime(s.time);
                  const body = (
                    <>
                      <b>
                        {t.time}
                        <small>{t.ampm}</small>
                      </b>
                      <span className="n">{s.type.name}</span>
                      <span className="w">
                        {firstName(s.teacher.name)} · {s.type.minutes} min
                      </span>
                    </>
                  );
                  const style = { animationDelay: `${ci * 60 + i * 50}ms` };
                  return s.started ? (
                    <div className="ms done" style={style} key={s.id}>
                      {body}
                    </div>
                  ) : (
                    <Link className="ms" href={`/book?class=${s.id}`} style={style} key={s.id} aria-label={`Book ${s.type.name}, ${DOW_FULL[p.dow]} ${t.time} ${t.ampm}`}>
                      {body}
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </div>
      )}
      <p className="note">{durationNote(classTypes)}</p>
    </section>
  );
}
