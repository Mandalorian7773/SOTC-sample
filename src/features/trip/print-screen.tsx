"use client";

import Link from "next/link";
import { ArrowLeft, Printer } from "lucide-react";
import { useTour } from "@/features/shell/tour-context";
import { Wordmark } from "@/features/shell/wordmark";
import { addDays, formatClock, formatDate, pad2 } from "@/lib/format";

/** A paper version of the same tour document. Print it, or save it as a PDF. */
export function PrintScreen() {
  const { tour, progress } = useTour();
  const start = progress.startDate;
  return (
    <div className="min-h-dvh bg-white text-ink">
      <div className="no-print sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-line bg-white/95 px-5 py-3 backdrop-blur">
        <Link href={`/tour/${tour.slug}`} className="inline-flex h-12 items-center gap-2 rounded-full border border-line-strong px-5 text-[15px] font-semibold hover:bg-paper">
          <ArrowLeft className="size-4" aria-hidden />
          Back
        </Link>
        <button type="button" onClick={() => window.print()} className="inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 text-[15px] font-semibold text-white hover:bg-night-2">
          <Printer className="size-4" aria-hidden />
          Print or save as PDF
        </button>
      </div>

      <div className="mx-auto max-w-[820px] px-6 py-10 print:max-w-none print:px-0 print:py-0">
        <header className="border-b-2 border-ink pb-6">
          <Wordmark />
          <h1 className="font-display mt-8 text-[46px] leading-[1.05]">{tour.title}</h1>
          <p className="mt-2 text-[16px] text-ink-2">
            {tour.durationDays} days · {tour.nights} nights · {tour.destination}
          </p>
          <p className="mt-4 text-[12.5px] leading-snug text-muted">{tour.disclaimer}</p>
        </header>

        {tour.days.map((day) => (
          <section key={day.dayNumber} className="print-avoid-break mt-9">
            <p className="text-[13px] font-semibold tracking-[0.12em] text-muted">
              DAY {pad2(day.dayNumber)}
              {start && ` · ${formatDate(addDays(start, day.dayNumber - 1)).toUpperCase()}`}
            </p>
            <h2 className="font-display mt-1 text-[30px] leading-tight">{day.title}</h2>
            <p className="mt-2 text-[14.5px] leading-relaxed text-ink-2">{day.story}</p>
            <ol className="mt-3 space-y-1.5 text-[14.5px]">
              {day.stops.map((stop, i) => (
                <li key={stop.id} className="flex gap-3">
                  <span className="w-5 shrink-0 font-semibold">{i + 1}.</span>
                  <span>
                    <span className="font-semibold">{stop.title}</span>
                    {stop.time && <span className="text-muted"> · around {formatClock(stop.time)}</span>}
                    <span className="block text-ink-2">{stop.summary}</span>
                  </span>
                </li>
              ))}
            </ol>
            <p className="mt-3 border-t border-line pt-2 text-[13px] text-ink-2">
              {day.meetingPoint && (
                <>
                  <strong>Meet:</strong> {day.meetingPoint.label}
                  {day.meetingPoint.time && ` at ${day.meetingPoint.time}`}.{" "}
                </>
              )}
              <strong>Meals:</strong>{" "}
              {[day.meals.breakfast && "breakfast", day.meals.lunch && `lunch (${day.meals.lunch.toLowerCase()})`, day.meals.dinner && "dinner"].filter(Boolean).join(", ")}.
              {day.stay && (
                <>
                  {" "}
                  <strong>Night:</strong> {day.stay}.
                </>
              )}
            </p>
          </section>
        ))}

        <p className="mt-10 border-t border-line pt-3 text-[11.5px] leading-snug text-muted">SOTC Journey is an independent concept and not an official SOTC product. Timings are suggestions.</p>
      </div>
    </div>
  );
}
