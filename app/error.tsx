"use client";

import Link from "next/link";
import { useEffect } from "react";
import { bookIntro, bookLead, bookLogo, bookNav, bookPage, bookTitle, bookWrap, eyebrow } from "@/components/site/styles";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className={bookPage}>
      <header className={cn(bookWrap, bookNav)}>
        <Link className={bookLogo} href="/">
          Fernlight.
        </Link>
      </header>
      <section className={cn(bookWrap, bookIntro)}>
        <div>
          <span className={eyebrow}>Something went wrong</span>
          <h1 className={bookTitle}>Give us a moment.</h1>
          <p className={bookLead}>We couldn&apos;t load the schedule just now. Please try again in a few seconds.</p>
          <p className={cn(bookLead, "mt-6 flex items-center gap-6")}>
            <Button type="button" variant="link" size="link" onClick={reset}>
              Try again
            </Button>
            <Button asChild variant="link" size="link">
              <Link href="/">Back to the studio →</Link>
            </Button>
          </p>
        </div>
      </section>
    </div>
  );
}
