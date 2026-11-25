import { eyebrow } from "@/components/site/styles";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatDateLong, formatTime } from "@/lib/schedule/format";
import type { Session } from "@/lib/schedule/types";
import { cn } from "@/lib/utils";

/** Teacher monogram colours, by the sheet's tone. */
const TONE: Record<string, string> = {
  forest: "bg-[linear-gradient(150deg,oklch(0.42_0.06_150),oklch(0.3_0.045_155))] text-forest-ink",
  clay: "bg-[linear-gradient(150deg,oklch(0.8_0.08_62),oklch(0.72_0.09_55))] text-[var(--clay-ink)]",
  sage: "bg-[linear-gradient(150deg,oklch(0.7_0.06_140),oklch(0.6_0.06_145))] text-ink",
};

export function LinkedClassSummary({ session, onExpand }: { session: Session; onExpand: () => void }) {
  const t = formatTime(session.time);
  const { teacher, type } = session;
  return (
    <Card variant="linked" className="animate-lift-a p-8 [animation-duration:.6s] max-tab:p-6">
      <span className={eyebrow}>You are booking</span>
      <h2 className="mt-2.5 mb-1.5 font-serif text-[40px]/[44px] tracking-[-.01em]">{type.name}</h2>
      <p className="mt-0 mb-6 font-serif text-[19px]/7 text-fern">
        {formatDateLong(session.date)} at {t.time} {t.ampm}
      </p>
      <div className="flex items-start gap-4">
        <div className={cn("grid size-[60px] flex-none place-items-center font-serif text-[28px]/none", TONE[teacher.tone])} aria-hidden="true">
          {teacher.initial}
        </div>
        <div>
          <span className={eyebrow}>Your teacher</span>
          <h3 className="m-0 font-serif text-[21px]/7">{teacher.name}</h3>
          <p className="mt-1 mb-0 max-w-[50ch] font-sans text-sm/[22px] text-ink-soft">{teacher.bio}</p>
        </div>
      </div>
      <p className="mt-6 mb-5 truncate font-sans text-[13px]/[18px] text-ink-soft">
        {type.minutes} minutes · {type.levelLabel} · Props and mats are free
      </p>
      <Button type="button" variant="link" size="link" onClick={onExpand}>
        Choose a different class →
      </Button>
    </Card>
  );
}
