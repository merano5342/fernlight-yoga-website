/**
 * Tailwind class strings for layout and type that repeat across pages.
 * Buttons and blocks have their own components (components/ui/button, components/ui/card).
 */

/** Small uppercase label above headings. */
export const eyebrow = "font-sans text-[11px]/[16px] font-medium tracking-[.2em] uppercase text-ink-soft";

/** Page column on the home page. */
export const wrap = "mx-auto max-w-[1080px] px-8 max-tab:px-5";

/** Page column on /book and the error page. */
export const bookWrap = "mx-auto max-w-[1040px] px-8 max-phone:px-5";

/** Space above each home section. */
export const section = "pt-[110px] max-tab:pt-20";

/** The small "AM/PM" after a serif time (size set where used). */
export const ampm = "font-sans font-medium tracking-[.1em] uppercase text-ink-soft";

/** Background and base type of /book and the error page. */
export const bookPage = "min-h-screen bg-[linear-gradient(180deg,oklch(0.99_0.008_88)_0%,oklch(0.972_0.02_100)_100%)] font-sans text-ink";

/** Top bar of /book and the error page. */
export const bookNav = "flex items-center justify-between pt-6 pb-4";

/** "Fernlight." wordmark linking home from /book and the error page. */
export const bookLogo = "font-serif text-2xl/none text-ink no-underline";

/** Intro block under the top bar on /book and the error page. */
export const bookIntro = "flex items-end justify-between gap-8 pt-6 pb-10";
export const bookTitle = "mt-3 mb-3.5 max-w-[14ch] font-serif text-[44px]/[48px] tracking-[-.01em] max-tab:text-4xl/10";
export const bookLead = "m-0 max-w-[44ch] font-sans text-[17px]/7 text-ink-soft";
