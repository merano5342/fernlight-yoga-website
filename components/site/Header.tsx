"use client";

import Link from "next/link";
import { useState } from "react";
import { wrap } from "@/components/site/styles";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const SECTIONS = [
  ["about", "About"],
  ["studio", "Studio"],
  ["schedule", "Schedule"],
  ["classes", "Classes"],
  ["teachers", "Teachers"],
  ["pricing", "Pricing"],
  ["faq", "FAQ"],
  ["contact", "Contact"],
] as const;

export function Header() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <header className={cn(wrap, "relative z-1 flex items-center justify-between gap-6 pt-6 max-tab:z-30 max-tab:pt-[18px]")}>
      <a className="font-serif text-[22px]/none text-ink no-underline" href="#top">
        Fernlight.
      </a>
      <Button
        type="button"
        variant="secondary"
        size="icon"
        className="hidden max-tab:grid max-tab:place-items-center"
        aria-label="Menu"
        aria-expanded={open}
        aria-controls="main-menu"
        onClick={() => setOpen((v) => !v)}
      >
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
          {open ? <path d="M5 5l12 12M17 5L5 17" /> : <path d="M3 7h16M3 15h16" />}
        </svg>
      </Button>
      <nav
        id="main-menu"
        className="flex items-center gap-[22px] max-tab:absolute max-tab:inset-x-5 max-tab:top-[68px] max-tab:z-20 max-tab:hidden max-tab:flex-col max-tab:items-stretch max-tab:gap-0 max-tab:bg-paper-raised max-tab:p-3 max-tab:data-[open=true]:flex"
        data-open={open}
        aria-label="Main"
      >
        {SECTIONS.map(([id, label]) => (
          <a
            key={id}
            className="font-sans text-[13px]/none font-medium text-ink-soft no-underline transition-colors duration-500 hover:text-fern max-tab:px-2.5 max-tab:py-3.5 max-tab:text-base/none"
            href={`#${id}`}
            onClick={close}
          >
            {label}
          </a>
        ))}
        <Button asChild size="sm" className="max-tab:mt-2 max-tab:justify-center">
          <Link href="/book" onClick={close}>
            <span>Book a class</span>
          </Link>
        </Button>
      </nav>
    </header>
  );
}
