"use client";

import { useMemo, useRef, useState } from "react";
import { BookingPanel } from "./BookingPanel";
import { ClassList } from "./ClassList";
import { DayStrip } from "./DayStrip";
import { LinkedClassSummary } from "./LinkedClassSummary";
import { WeekSwitch } from "./WeekSwitch";
import type { BookingInput, BookResult } from "@/lib/booking/schema";
import { addDays, BOOKING_DAYS, daysBetween, mondayOf } from "@/lib/schedule/expand";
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
  const bookableDates = useMemo(() => new Set(dates), [dates]);
  // Calendar weeks run Monday–Sunday and cover the whole 14-day booking window.
  const firstMonday = mondayOf(today);
  const weekCount = Math.ceil((daysBetween(firstMonday, today) + BOOKING_DAYS) / 7);
  const weekOf = (date: string) => Math.floor(daysBetween(firstMonday, date) / 7);
  const datesOfWeek = (w: number) => Array.from({ length: 7 }, (_, i) => addDays(firstMonday, w * 7 + i));
  const classStep = useRef<HTMLHeadingElement>(null);
  const isNarrow = () => typeof window !== "undefined" && window.matchMedia?.("(max-width: 900px)").matches;
  const bookable = (s: Session) => !s.started && (spots === null || (spots[s.id] ?? 0) > 0);

  const linkedSession = initial.classId ? sessions.find((s) => s.id === initial.classId) : undefined;
  const linkOk = linkedSession !== undefined && bookable(linkedSession);
  const notice = initial.classId && !linkOk ? "This class is no longer available. Please pick another time." : null;

  const [filters, setFilters] = useState({ type: initial.type, teacher: initial.teacher });
  const [expanded, setExpanded] = useState(!linkOk);
  const [selectedId, setSelectedId] = useState<string | null>(linkOk ? linkedSession!.id : null);
  const [selectedDate, setSelectedDate] = useState(() => {
    if (linkOk) return linkedSession!.date;
    return initial.day && bookableDates.has(initial.day) ? initial.day : today;
  });
  const [week, setWeek] = useState(() => weekOf(selectedDate));

  const visible = sessions.filter(
    (s) => (!filters.type || s.type.id === filters.type) && (!filters.teacher || s.teacher.id === filters.teacher),
  );
  const selected = sessions.find((s) => s.id === selectedId) ?? null;
  const weekDates = datesOfWeek(week);
  const day = dates.indexOf(selectedDate);

  const pickDay = (date: string) => {
    setSelectedDate(date);
    if (isNarrow()) classStep.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const changeWeek = (w: number) => {
    setWeek(w);
    // keep the class list on the same weekday, or the first bookable day of the week being shown
    const sameWeekday = addDays(firstMonday, w * 7 + daysBetween(mondayOf(selectedDate), selectedDate));
    const firstBookable = datesOfWeek(w).find((d) => bookableDates.has(d))!;
    setSelectedDate(bookableDates.has(sameWeekday) ? sameWeekday : firstBookable);
  };
  const pickClass = (id: string) => {
    setSelectedId(id);
    if (isNarrow()) document.getElementById("booking-panel")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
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
            <h2 className="step eyebrow">
              <b className="stepn">1</b> Choose a day
            </h2>
            <WeekSwitch week={week} count={weekCount} range={[weekDates[0], weekDates[6]]} onWeek={changeWeek} />
            <DayStrip dates={weekDates} bookable={bookableDates} selected={selectedDate} onPick={pickDay} />
            <h2 className="step eyebrow" ref={classStep} key={`step-${selectedDate}`}>
              <b className="stepn">2</b> Choose a class · {formatDateLong(selectedDate)}
            </h2>
            <p className="hint">Tap a class to reserve your spot.</p>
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
              key={`${selectedDate}-${filters.type ?? ""}-${filters.teacher ?? ""}`}
              sessions={visible.filter((s) => s.date === selectedDate)}
              spots={spots}
              selectedId={selectedId}
              alternate={day % 2 === 1}
              onPick={pickClass}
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
