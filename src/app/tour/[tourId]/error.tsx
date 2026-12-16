"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function TourError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <main className="grid min-h-dvh place-items-center bg-paper px-6 text-center">
      <div className="max-w-md">
        <p className="eyebrow text-brand-deep">Something went wrong</p>
        <h1 className="font-display mt-3 text-[40px] leading-tight">We could not open this journey</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">Your saved stamps and notes are safe on this device. Try again, or head back to the start.</p>
        <div className="mt-6 flex justify-center gap-2">
          <button type="button" onClick={reset} className="inline-flex h-11 items-center rounded-full bg-ink px-5 text-[14px] font-semibold text-white hover:bg-night-2">
            Try again
          </button>
          <Link href="/" className="inline-flex h-11 items-center rounded-full border border-line-strong px-5 text-[14px] font-semibold hover:bg-paper-2">
            Back to start
          </Link>
        </div>
      </div>
    </main>
  );
}
