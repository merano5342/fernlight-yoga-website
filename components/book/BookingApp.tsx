"use client";

import { useMemo, useRef, useState } from "react";
import { BookingPanel } from "./BookingPanel";
import { ClassList } from "./ClassList";
import { DayStrip } from "./DayStrip";
import { LinkedClassSummary } from "./LinkedClassSummary";
import { StepNumber, stepHeading } from "./step";
import { WeekSwitch } from "./WeekSwitch";
import { bookWrap } from "@/components/site/styles";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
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
  const matches = (s: Session) => (!filters.type || s.type.id === filters.type) && (!filters.teacher || s.teacher.id === filters.teacher);
  const [expanded, setExpanded] = useState(!linkOk);
  const [selectedId, setSelectedId] = useState<string | null>(linkOk ? linkedSession!.id : null);
  const [selectedDate, setSelectedDate] = useState(() => {
    if (linkOk) return linkedSession!.date;
    if (initial.day && bookableDates.has(initial.day)) return initial.day;
    // a ?type / ?teacher link opens on the first day that still has a matching class
    if (initial.type || initial.teacher) return sessions.find((s) => matches(s) && !s.started)?.date ?? today;
    return today;
  });
  const [week, setWeek] = useState(() => weekOf(selectedDate));

  const visible = sessions.filter(matches);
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
    <main className={cn(bookWrap, "grid grid-cols-[minmax(0,1fr)_330px] items-start gap-12 pb-[72px] max-tab:grid-cols-[minmax(0,1fr)] max-tab:gap-8")}>
      <div>
        {!expanded && selected ? (
          <LinkedClassSummary session={selected} onExpand={() => setExpanded(true)} />
        ) : (
          <div>
            {notice ? (
              <p className="mt-0 mb-6 bg-[linear-gradient(90deg,oklch(0.95_0.03_60),oklch(0.97_0.02_80))] px-4 py-3.5 font-sans text-sm/[22px] text-brick-text" role="status">
                {notice}
              </p>
            ) : null}
            <h2 className={stepHeading}>
              <StepNumber n={1} /> Choose a day
            </h2>
            <WeekSwitch week={week} count={weekCount} range={[weekDates[0], weekDates[6]]} onWeek={changeWeek} />
            <DayStrip dates={weekDates} bookable={bookableDates} selected={selectedDate} onPick={pickDay} />
            <h2 className={cn(stepHeading, "animate-lift-a [animation-duration:.5s]")} ref={classStep} key={`step-${selectedDate}`}>
              <StepNumber n={2} /> Choose a class · {formatDateLong(selectedDate)}
            </h2>
            <p className="-mt-1.5 mb-3.5 font-sans text-sm/[22px] text-ink-soft">Tap a class to reserve your spot.</p>
            {spots === null ? (
              <p className="-mt-1 mb-3.5 font-sans text-[13px]/5 text-ink-soft" role="status">
                Live availability is unavailable right now — we&apos;ll confirm your spot when you book.
              </p>
            ) : null}
            {filtered ? (
              <p className="-mt-1 mb-3.5 font-sans text-[13px]/5 text-ink-soft">
                {filterLabel} ·{" "}
                <Button type="button" variant="link" size="link" className="text-[13px]/none" onClick={() => setFilters({ type: undefined, teacher: undefined })}>
                  Show all classes
                </Button>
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
        key={selected?.id ?? "none"}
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
