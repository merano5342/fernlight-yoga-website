"use client";

import { useMemo, useState } from "react";
import { BookingPanel } from "./BookingPanel";
import { ClassList } from "./ClassList";
import { DayStrip } from "./DayStrip";
import { LinkedClassSummary } from "./LinkedClassSummary";
import { WeekSwitch } from "./WeekSwitch";
import type { BookingInput, BookResult } from "@/lib/booking/schema";
import { addDays, BOOKING_DAYS } from "@/lib/schedule/expand";
import { formatDateLong } from "@/lib/schedule/format";
import type { ClassType, Session, Teacher } from "@/lib/schedule/types";



export type BookingAppProps = {
  sessions: Session[];
  classTypes: Record<string, ClassType>;
  teachers: Record<string, Teacher>;
  /** null when live availability could not be read; the server still checks on submit. */
  spots: Record<string, number> | null;
  today: string;
  initial: { classId?: string; type?: string; teacher?: string; day?: string };
  onBook: (input: BookingInput) => Promise<BookResult>;
  onFull?: () => void;
};

export function BookingApp({ sessions, classTypes, teachers, spots, today, initial, onBook, onFull }: BookingAppProps) {
  const dates = useMemo(() => Array.from({ length: BOOKING_DAYS }, (_, i) => addDays(today, i)), [today]);
  const bookable = (s: Session) => !s.started && (spots === null || (spots[s.id] ?? 0) > 0);

  const linkedSession = initial.classId ? sessions.find((s) => s.id === initial.classId) : undefined;
  const linkOk = linkedSession !== undefined && bookable(linkedSession);
  const notice = initial.classId && !linkOk ? "This class is no longer available. Please pick another time." : null;

  const [filters, setFilters] = useState({ type: initial.type, teacher: initial.teacher });
  const [expanded, setExpanded] = useState(!linkOk);
  const [selectedId, setSelectedId] = useState<string | null>(linkOk ? linkedSession!.id : null);
  const [day, setDay] = useState(() => {
    if (linkOk) return dates.indexOf(linkedSession!.date);
    const i = initial.day ? dates.indexOf(initial.day) : -1;
    return i >= 0 ? i : 0;
  });

  const visible = sessions.filter(
    (s) => (!filters.type || s.type.id === filters.type) && (!filters.teacher || s.teacher.id === filters.teacher),
  );
  const selected = sessions.find((s) => s.id === selectedId) ?? null;
  const week = day < 7 ? 0 : 1;
  const weekDates = dates.slice(week * 7, week * 7 + 7);
  const typeName = filters.type ? (classTypes[filters.type]?.name ?? filters.type) : null;
  const teacherName = filters.teacher ? (teachers[filters.teacher]?.name.split(" ")[0] ?? filters.teacher) : null;
  const filtered = Boolean(filters.type || filters.teacher);
  const filterLabel = `Showing ${typeName ? `${typeName} ` : ""}classes${teacherName ? ` with ${teacherName}` : ""}`;

  return (
    <main className="wrap main">
      <div>
        {!expanded && selected ? (
          <LinkedClassSummary session={selected} onExpand={() => setExpanded(true)} />
        ) : (
          <div>
            {notice ? (
              <p className="notice" role="status">
                {notice}
              </p>
            ) : null}
            <h2 className="step eyebrow">Choose a day</h2>
            <WeekSwitch
              week={week}
              range={[weekDates[0], weekDates[6]]}
              onWeek={(w) => setDay(w * 7 + (day % 7))}
            />
            <DayStrip
              dates={weekDates}
              offset={week * 7}
              selected={day}
              counts={weekDates.map((d) => visible.filter((s) => s.date === d).length)}
              onPick={setDay}
            />
            <h2 className="step eyebrow">Choose a class · {formatDateLong(dates[day])}</h2>
            {spots === null ? (
              <p className="filter" role="status">
                Live availability is unavailable right now — we&apos;ll confirm your spot when you book.
              </p>
            ) : null}
            {filtered ? (
              <p className="filter">
                {filterLabel} ·{" "}
                <button type="button" className="lnk" onClick={() => setFilters({ type: undefined, teacher: undefined })}>
                  Show all classes
                </button>
              </p>
            ) : null}
            <ClassList
              key={`${day}-${filters.type ?? ""}-${filters.teacher ?? ""}`}
              sessions={visible.filter((s) => s.date === dates[day])}
              spots={spots}
              selectedId={selectedId}
              alternate={day % 2 === 1}
              onPick={setSelectedId}
            />
          </div>
        )}
      </div>
      <BookingPanel
        session={selected}
        onBook={onBook}
        onFull={onFull}
        onReset={() => {
          setSelectedId(null);
          setExpanded(true);
        }}
      />
    </main>
  );
}
