"use client";

import Link from "next/link";
import { useState } from "react";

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
    <header className="wrap nav">
      <a className="logo" href="#top">
        Fernlight.
      </a>
      <button
        type="button"
        className="menu-toggle"
        aria-label="Menu"
        aria-expanded={open}
        aria-controls="main-menu"
        onClick={() => setOpen((v) => !v)}
      >
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
          {open ? <path d="M5 5l12 12M17 5L5 17" /> : <path d="M3 7h16M3 15h16" />}
        </svg>
      </button>
      <nav id="main-menu" className="menu" data-open={open} aria-label="Main">
        {SECTIONS.map(([id, label]) => (
          <a key={id} className="m" href={`#${id}`} onClick={close}>
            {label}
          </a>
        ))}
        <Link className="btn sm" href="/book" onClick={close}>
          <span>Book a class</span>
        </Link>
      </nav>
    </header>
  );
}
