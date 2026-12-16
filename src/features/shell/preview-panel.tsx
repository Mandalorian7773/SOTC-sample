"use client";

import { Check, RotateCcw } from "lucide-react";
import { Sheet } from "@/components/ui/sheet";
import type { Preview } from "@/domain/progress.schema";
import { cn } from "@/lib/cn";
import { useTour, useTourUi } from "./tour-context";

/**
 * The demo clock. A real booking would know today's date; this sample lets the
 * presenter choose which moment of the trip to show.
 */
export function PreviewPanel() {
  const { tour, progress, setPreview, resetProgress } = useTour();
  const { panel, closePanel } = useTourUi();
  const current = progress.preview;

  const options: { key: string; preview: Preview; title: string }[] = [
    { key: "before", preview: { phase: "before", dayNumber: 1 }, title: "Before the trip" },
    ...tour.days.map((d) => ({ key: `day-${d.dayNumber}`, preview: { phase: "during" as const, dayNumber: d.dayNumber }, title: `Day ${d.dayNumber}: ${d.title}` })),
    { key: "after", preview: { phase: "after", dayNumber: tour.days.length }, title: "After the trip" },
  ];
  const isCurrent = (p: Preview) => p.phase === current.phase && (p.phase !== "during" || p.dayNumber === current.dayNumber);

  return (
    <Sheet open={panel === "preview"} onClose={closePanel} title="Choose the day">
      <div className="px-5 py-5">
        <p className="text-[16px] leading-relaxed text-ink-2">This is a demo, so there is no real travel date. Pick a moment and the whole app behaves as if it were that day.</p>

        <fieldset className="mt-5">
          <legend className="sr-only">Show the trip as</legend>
          <div className="space-y-2">
            {options.map((o) => {
              const active = isCurrent(o.preview);
              return (
                <label key={o.key} className={cn("flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 transition-colors", active ? "border-ink bg-ink text-white" : "border-line hover:bg-paper-2")}>
                  <input type="radio" name="preview" className="sr-only" checked={active} onChange={() => setPreview(o.preview)} />
                  <span className={cn("grid size-6 shrink-0 place-items-center rounded-full border", active ? "border-white bg-white text-ink" : "border-line-strong")}>{active && <Check className="size-4" strokeWidth={3} aria-hidden />}</span>
                  <span className="text-[16px] font-medium">{o.title}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <button type="button" onClick={resetProgress} className="mt-6 inline-flex h-12 items-center gap-2 rounded-full border border-line-strong px-5 text-[15px] font-semibold hover:bg-paper-2">
          <RotateCcw className="size-4" aria-hidden />
          Start the demo again
        </button>
        <p className="mt-2 text-[13.5px] text-muted">Clears the stamps, notes and ticks saved on this device.</p>
      </div>
    </Sheet>
  );
}
