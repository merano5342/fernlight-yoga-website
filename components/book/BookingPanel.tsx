"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Link as LinkIcon } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { StepNumber } from "./step";
import { eyebrow } from "@/components/site/styles";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useOrigin } from "@/hooks/use-origin";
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
import { cn } from "@/lib/utils";

/** The side panel: sticky beside the class list on desktop, in the flow on narrow screens. */
const panel = "sticky top-6 scroll-mt-4 animate-lift-a p-7 [animation-duration:.6s] max-tab:static max-phone:p-[22px]";
const panelEyebrow = cn(eyebrow, "flex items-center");
const panelTitle = "mt-2.5 mb-1 font-serif text-[28px]/[34px]";
const panelText = "mt-0 mb-5 font-sans text-sm/[22px] text-ink";
const fieldLabel = "mb-1.5 block font-sans text-[11px]/4 font-medium tracking-[.18em] uppercase";

type Props = {
  session: Session | null;
  onBook: (input: BookingInput) => Promise<BookResult>;
  onFull?: () => void;
  onReset: () => void;
};

/** Holds the form for one session. The parent keys it by session id, so choosing another class starts fresh. */
export function BookingPanel({ session, onBook, onFull, onReset }: Props) {
  const [done, setDone] = useState<{ firstName: string; email: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const form = useForm<BookingFormValues, unknown, BookingInput>({
    resolver: zodResolver(bookingInputSchema),
    mode: "onChange",
    defaultValues: { classId: session?.id ?? "", name: "", email: "", company: "" },
  });
  const { register, handleSubmit, formState } = form;
  const origin = useOrigin();

  if (!session) {
    return (
      <Card asChild variant="panel" className={panel}>
        <aside id="booking-panel" aria-live="polite">
          <span className={panelEyebrow}>
            <StepNumber n={3} /> Your details
          </span>
          <h3 className={panelTitle}>Nothing chosen yet</h3>
          <p className="m-0 font-sans text-sm/[22px]">Pick a class on the left. You will only need your name and email.</p>
        </aside>
      </Card>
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
    <Card asChild variant="panel" className={panel}>
    <aside id="booking-panel" aria-live="polite">
      {done ? (
        <div>
          <span className={panelEyebrow}>Booked</span>
          <h3 className={cn(panelTitle, "text-[32px]/[38px]")}>See you on the mat, {done.firstName}.</h3>
          <p className={panelText}>
            {session.type.name}, {formatDateLong(session.date)} at {t.time} {t.ampm}. Your spot is saved under {done.email}.
            Arrive ten minutes early.
          </p>
          <Button type="button" variant="link" size="link" onClick={onReset}>
            Book another class →
          </Button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate>
          <span className={panelEyebrow}>
            <StepNumber n={3} /> Your details
          </span>
          <h3 className={panelTitle}>{session.type.name}</h3>
          <p className={panelText}>
            {when} with {session.teacher.name}
          </p>
          <input type="hidden" {...register("classId")} />
          <div className="mb-3.5 block">
            <Label htmlFor="bk-name" className="block">
              <span className={fieldLabel}>Name</span>
            </Label>
            <Input className="focus-visible:outline-offset-2" id="bk-name" type="text" autoComplete="name" {...register("name")} />
          </div>
          <div className="mb-3.5 block">
            <Label htmlFor="bk-email" className="block">
              <span className={fieldLabel}>Email</span>
            </Label>
            <Input className="focus-visible:outline-offset-2" id="bk-email" type="email" autoComplete="email" inputMode="email" {...register("email")} />
          </div>
          {/* honeypot: hidden from people, filled in by bots */}
          <div className="absolute -left-[10000px] h-px w-px overflow-hidden" aria-hidden="true">
            <label htmlFor="bk-company">Company</label>
            <input id="bk-company" type="text" tabIndex={-1} autoComplete="off" {...register("company")} />
          </div>
          <Button type="submit" size="block" className="mt-1.5 flex focus-visible:outline-offset-2" disabled={!formState.isValid || formState.isSubmitting}>
            <span>{formState.isSubmitting ? "Reserving…" : "Reserve my spot"}</span>
            <span aria-hidden="true">→</span>
          </Button>
          {error ? (
            <p className="mt-3.5 mb-0 font-sans text-sm/[22px] font-medium text-brick-text" role="alert">
              {error}
            </p>
          ) : null}
        </form>
      )}
      <div className="mt-6">
        <span className={eyebrow}>Share this class</span>
        <Button
          type="button"
          variant="soft"
          size="sm"
          className="mt-2.5 w-full justify-center gap-2"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(shareUrl);
              setCopied(true);
            } catch {
              setCopied(false);
            }
          }}
        >
          {copied ? <Check className="size-4" aria-hidden="true" /> : <LinkIcon className="size-4" aria-hidden="true" />}
          <span aria-live="polite">{copied ? "Link copied" : "Copy link to this class"}</span>
        </Button>
      </div>
    </aside>
    </Card>
  );
}
