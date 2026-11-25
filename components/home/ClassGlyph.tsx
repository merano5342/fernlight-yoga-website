/** Parts of a glyph that move turn around their own centre. */
const part = "origin-center [transform-box:fill-box]";

/**
 * Thin-line class symbols, copied from design rf/Editorial.dc.html.
 * Animated while the parent card (`group`) is hovered.
 */
export function ClassGlyph({ type }: { type: string }) {
  const common = {
    className: "size-[72px] flex-none overflow-visible text-fern opacity-80 transition-opacity duration-600 group-hover:opacity-100 max-phone:size-[60px]",
    viewBox: "0 0 64 64",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1,
    strokeLinecap: "round" as const,
    "aria-hidden": true,
  };
  switch (type) {
    case "beginner":
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="8" />
          <g className={`${part} group-hover:animate-orbit`}>
            <circle cx="32" cy="32" r="16" strokeDasharray="74 26" />
            <circle cx="32" cy="16" r="1.8" />
          </g>
          <circle className={`${part} group-hover:animate-pulse-core`} cx="32" cy="32" r="1.5" fill="currentColor" stroke="none" />
          <circle cx="56" cy="9" r="1.6" />
          <circle cx="7" cy="52" r="1.6" />
        </svg>
      );
    case "gentle":
      return (
        <svg {...common}>
          <path className={`${part} group-hover:animate-sway`} d="M6 24 C 15 13 24 35 32 24 S 49 13 58 24" />
          <path className={`${part} group-hover:animate-sway-back`} d="M6 38 C 15 27 24 49 32 38 S 49 27 58 38" />
          <circle cx="56" cy="10" r="1.6" />
          <circle cx="8" cy="52" r="1.6" />
        </svg>
      );
    case "yin":
      return (
        <svg {...common}>
          <path className={`${part} group-hover:animate-rock`} d="M44 6 C 26 8 16 26 22 42 C 28 55 42 58 54 50 C 40 50 31 40 32 28 C 33 20 38 12 44 6 Z" />
          <path className={`${part} group-hover:animate-twinkle`} d="M21 20 L21 46 M8 33 L34 33" />
          <circle cx="54" cy="14" r="1.6" />
        </svg>
      );
    case "vinyasa":
      return (
        <svg {...common}>
          <g className={`${part} group-hover:animate-orbit-slow`}>
            <ellipse cx="32" cy="32" rx="27" ry="9" transform="rotate(-38 32 32)" />
            <circle cx="59" cy="32" r="1.5" fill="currentColor" stroke="none" transform="rotate(-38 32 32)" />
          </g>
          <g className={`${part} group-hover:animate-orbit-back`}>
            <ellipse cx="32" cy="32" rx="21" ry="7" transform="rotate(34 32 32)" />
            <circle cx="11" cy="32" r="1.5" fill="currentColor" stroke="none" transform="rotate(34 32 32)" />
          </g>
          <circle cx="32" cy="32" r="1.5" fill="currentColor" stroke="none" />
        </svg>
      );
    case "power":
      return (
        <svg {...common}>
          <g className={`${part} group-hover:animate-orbit-rays`}>
            <path
              strokeWidth={0.9}
              d="M36.0 32.0L59.0 32.0 M35.6 33.7L44.7 37.9 M34.7 35.0L46.7 48.3 M33.4 35.8L41.9 59.3 M31.7 36.0L30.5 48.9 M30.1 35.5L20.3 54.1 M28.9 34.6L22.0 40.4 M28.1 33.0L6.9 38.7 M28.0 31.7L12.1 30.3 M28.5 30.1L6.4 18.4 M29.5 28.8L22.8 20.2 M31.0 28.1L25.8 8.8 M32.7 28.1L36.9 4.4 M34.3 28.7L42.3 17.3 M35.5 30.0L51.9 20.5 M35.9 31.3L43.8 29.9"
            />
            <circle cx="62.0" cy="32.0" r="1.3" fill="currentColor" stroke="none" />
            <circle cx="42.9" cy="62.1" r="1.3" fill="currentColor" stroke="none" />
            <circle cx="4.0" cy="39.5" r="1.3" fill="currentColor" stroke="none" />
            <circle cx="3.7" cy="17.0" r="1.3" fill="currentColor" stroke="none" />
            <circle cx="37.4" cy="1.5" r="1.3" fill="currentColor" stroke="none" />
          </g>
          <circle className={`${part} group-hover:animate-pulse-sun`} cx="32" cy="32" r="9" />
        </svg>
      );
    default:
      // A class type added in the sheet later gets a simple ring.
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="14" />
          <circle cx="32" cy="32" r="1.5" fill="currentColor" stroke="none" />
        </svg>
      );
  }
}

