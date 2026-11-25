import { formatDateLong, formatTime } from "@/lib/schedule/format";
import type { Session } from "@/lib/schedule/types";

export function LinkedClassSummary({ session, onExpand }: { session: Session; onExpand: () => void }) {
  const t = formatTime(session.time);
  const { teacher, type } = session;
  return (
    <div className="linked">
      <span className="eyebrow">You are booking</span>
      <h2>{type.name}</h2>
      <p className="when">
        {formatDateLong(session.date)} at {t.time} {t.ampm}
      </p>
      <div className="tch">
        <div className={`mono m-${teacher.tone}`} aria-hidden="true">
          {teacher.initial}
        </div>
        <div>
          <span className="eyebrow">Your teacher</span>
          <h3>{teacher.name}</h3>
          <p>{teacher.bio}</p>
        </div>
      </div>
      <p className="meta" style={{ margin: "24px 0 20px" }}>
        {type.minutes} minutes · {type.levelLabel} · Props and mats are free
      </p>
      <button type="button" className="lnk" onClick={onExpand}>
        Choose a different class →
      </button>
    </div>
  );
}
