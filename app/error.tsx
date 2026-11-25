"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="bookpage">
      <header className="wrap nav">
        <Link className="logo" href="/">
          Fernlight.
        </Link>
      </header>
      <section className="wrap hero">
        <div>
          <span className="eyebrow">Something went wrong</span>
          <h1>Give us a moment.</h1>
          <p>We couldn&apos;t load the schedule just now. Please try again in a few seconds.</p>
          <p style={{ marginTop: 24, display: "flex", gap: 24, alignItems: "center" }}>
            <button type="button" className="lnk" onClick={reset}>
              Try again
            </button>
            <Link className="back" href="/">
              Back to the studio →
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
