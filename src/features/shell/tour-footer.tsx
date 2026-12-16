"use client";

import Link from "next/link";
import { useMemo } from "react";
import type { Media } from "@/domain/tour.schema";
import { useTour } from "./tour-context";

export function TourFooter() {
  const { tour } = useTour();
  const credits = useMemo(() => {
    const all: Media[] = [tour.cover, ...tour.days.flatMap((d) => [d.cover, ...d.stops.flatMap((s) => s.images)])];
    return Array.from(new Map(all.map((m) => [m.id, m])).values());
  }, [tour]);

  return (
    <footer className="no-print overflow-hidden bg-night text-white">
      <div className="mx-auto max-w-[1500px] px-5 pt-14 md:px-10 md:pt-20">
        <div className="grid gap-8 md:grid-cols-[1.4fr_1fr]">
          <p className="max-w-xl text-[15px] leading-relaxed text-white/65">{tour.disclaimer} SOTC Journey is an independent concept and is not connected to SOTC. What you tick off or write is saved on this device only.</p>
          <div className="text-[15px]">
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-white/85">
              <li>
                <Link href="/" className="underline-offset-4 hover:underline">
                  About this concept
                </Link>
              </li>
              <li>
                <Link href={`/tour/${tour.slug}/print`} className="underline-offset-4 hover:underline">
                  Print the itinerary
                </Link>
              </li>
            </ul>
            <details className="mt-4">
              <summary className="cursor-pointer text-white/65 underline-offset-4 select-none hover:underline">Photo and map credits</summary>
              <ul className="mt-3 grid gap-1.5 text-[13px] leading-snug text-white/55">
                <li>Map data © OpenStreetMap contributors.</li>
                {credits.map((m) => (
                  <li key={m.id}>
                    <a href={m.credit.sourceUrl} target="_blank" rel="noreferrer" className="text-white/75 underline-offset-2 hover:underline">
                      {m.alt}
                    </a>
                    : {m.credit.author}, {m.credit.license}, Wikimedia Commons
                  </li>
                ))}
              </ul>
            </details>
          </div>
        </div>
      </div>
      <p aria-hidden className="font-display pointer-events-none mt-6 -mb-[0.2em] text-center text-[27vw] leading-[0.8] font-light italic text-white/[0.07] select-none">
        Journey
      </p>
    </footer>
  );
}
