"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  bookingInputSchema,
  FAILURE_MESSAGES,
  type BookingFormValues,
  type BookingInput,
  type BookResult,
} from "@/lib/booking/schema";
import { formatDateLong, formatTime } from "@/lib/schedule/format";
import type { Session } from "@/lib/schedule/types";

type Props = {
  session: Session | null;
  onBook: (input: BookingInput) => Promise<BookResult>;
  onFull?: () => void;
  onReset: () => void;
};

export function BookingPanel({ session, onBook, onFull, onReset }: Props) {
  const [done, setDone] = useState<{ firstName: string; email: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [origin, setOrigin] = useState("");
  const [copied, setCopied] = useState(false);

  const form = useForm<BookingFormValues, unknown, BookingInput>({
    resolver: zodResolver(bookingInputSchema),
    mode: "onChange",
    defaultValues: { classId: session?.id ?? "", name: "", email: "", company: "" },
  });
  const { register, handleSubmit, setValue, formState } = form;

  useEffect(() => setOrigin(window.location.origin), []);
  useEffect(() => {
    setValue("classId", session?.id ?? "", { shouldValidate: true });
    setDone(null);
    setError(null);
    setCopied(false);
  }, [session?.id, setValue]);

  if (!session) {
    return (
      <aside className="panel" id="booking-panel" aria-live="polite">
        <span className="eyebrow">
          <b className="stepn">3</b> Your details
        </span>
        <h3>Nothing chosen yet</h3>
        <p className="empty">Pick a class on the left. You will only need your name and email.</p>
      </aside>
    );
  }

  const t = formatTime(session.time);
  const when = `${formatDateLong(session.date)}, ${t.time} ${t.ampm}`;
  const shareUrl = `${origin}/book?class=${session.id}`;

  const submit = handleSubmit(async (values) => {
    setError(null);
    let result: BookResult;
    try {
      result = await onBook(values);
    } catch {
      result = { ok: false, reason: "error" };
    }
    if (result.ok) {
      setDone({ firstName: values.name.split(" ")[0], email: values.email });
      form.reset({ classId: session.id, name: "", email: "", company: "" });
    } else {
      setError(FAILURE_MESSAGES[result.reason]);
      if (result.reason === "full") onFull?.();
    }
  });

  return (
    <aside className="panel" id="booking-panel" aria-live="polite">
      {done ? (
        <div className="done">
          <span className="eyebrow">Booked</span>
          <h3>See you on the mat, {done.firstName}.</h3>
          <p className="sub">
            {session.type.name}, {formatDateLong(session.date)} at {t.time} {t.ampm}. Your spot is saved under {done.email}.
            Arrive ten minutes early.
          </p>
          <button type="button" className="lnk" onClick={onReset}>
            Book another class →
          </button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate>
          <span className="eyebrow">
            <b className="stepn">3</b> Your details
          </span>
          <h3>{session.type.name}</h3>
          <p className="sub">
            {when} with {session.teacher.name}
          </p>
          <input type="hidden" {...register("classId")} />
          <div className="fld">
            <Label htmlFor="bk-name">
              <span>Name</span>
            </Label>
            <Input id="bk-name" type="text" autoComplete="name" {...register("name")} />
          </div>
          <div className="fld">
            <Label htmlFor="bk-email">
              <span>Email</span>
            </Label>
            <Input id="bk-email" type="email" autoComplete="email" inputMode="email" {...register("email")} />
          </div>
          <div className="hp" aria-hidden="true">
            <label htmlFor="bk-company">Company</label>
            <input id="bk-company" type="text" tabIndex={-1} autoComplete="off" {...register("company")} />
          </div>
          <button type="submit" className="btn" disabled={!formState.isValid || formState.isSubmitting}>
            <span>{formState.isSubmitting ? "Reserving…" : "Reserve my spot"}</span>
            <span aria-hidden="true">→</span>
          </button>
          {error ? (
            <p className="err" role="alert">
              {error}
            </p>
          ) : null}
        </form>
      )}
      <div className="share">
        <span className="eyebrow">Link to this class</span>
        <code>{shareUrl}</code>
        <button
          type="button"
          className="lnk"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(shareUrl);
              setCopied(true);
            } catch {
              setCopied(false);
            }
          }}
        >
          {copied ? "Copied ✓" : "Copy link"}
        </button>
      </div>
    </aside>
  );
}
