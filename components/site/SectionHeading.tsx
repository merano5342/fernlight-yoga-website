export function SectionHeading({
  eyebrow,
  line1,
  line2,
  className = "sh rv",
}: {
  eyebrow: string;
  line1: string;
  line2: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <span className="eyebrow">{eyebrow}</span>
      <h2 className="big">
        {line1}
        <em>{line2}</em>
      </h2>
    </div>
  );
}
