"use client";

import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowRight, BellRing, Flag, Home, Route, Sunrise, Undo2, Users, Zap } from "lucide-react";
import { useEffect, useMemo } from "react";
import { Sheet } from "@/components/ui/sheet";
import { useTour, useTourUi } from "@/features/shell/tour-context";
import { cn } from "@/lib/cn";
import { buildFeed, type TripUpdate } from "./engine";

const ICONS: Record<TripUpdate["kind"], typeof BellRing> = { change: Zap, next: Route, meet: Users, tomorrow: Sunrise, welcome: Flag, home: Home };

export function UpdatesPanel() {
  const { tour, baseTour, progress, setChangeApplied, markUpdatesRead } = useTour();
  const { panel, closePanel, openStop, pushToast } = useTourUi();
  const router = useRouter();
  const open = panel === "updates";
  const feed = useMemo(() => buildFeed(baseTour, tour, progress), [baseTour, tour, progress]);
  const change = baseTour.demoChange;

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => markUpdatesRead(feed.map((u) => u.id)), 1200);
    return () => window.clearTimeout(t);
  }, [open, feed, markUpdatesRead]);

  function act(update: TripUpdate) {
    if (update.action?.stopId) openStop(update.action.stopId);
    else if (update.action?.href) {
      closePanel();
      router.push(update.action.href);
    }
  }

  return (
    <Sheet open={open} onClose={closePanel} title="Updates">
      {change && (
        <div className="m-5 rounded-3xl bg-night p-6 text-white">
          <p className="eyebrow text-brass-light">Try it</p>
          <p className="font-display mt-2 text-[28px] leading-[1.08]">What happens when the plan changes?</p>
          <p className="mt-2 text-[15.5px] leading-relaxed text-white/75">Tap the button. Day {change.dayNumber} is re-ordered, and every traveller sees it at once.</p>
          {progress.changeApplied ? (
            <button type="button" onClick={() => setChangeApplied(false)} className="mt-5 inline-flex h-12 items-center gap-2 rounded-full border border-white/35 px-5 text-[15px] font-semibold hover:bg-white/10">
              <Undo2 className="size-4" aria-hidden />
              Put the plan back
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setChangeApplied(true);
                pushToast({ title: `Day ${change.dayNumber} has changed`, body: change.headline, href: `/tour/${tour.slug}/day/${change.dayNumber}` });
              }}
              className="mt-5 inline-flex h-12 items-center gap-2 rounded-full bg-white px-5 text-[15px] font-semibold text-night hover:bg-paper"
            >
              <Zap className="size-4" aria-hidden />
              Change Day {change.dayNumber}
            </button>
          )}
        </div>
      )}

      <ul className="space-y-3 px-5 pb-6">
        {feed.map((u, i) => {
          const Icon = ICONS[u.kind];
          return (
            <motion.li key={u.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i, duration: 0.45, ease: [0.16, 1, 0.3, 1] }} className={cn("rounded-3xl border bg-card p-5", u.kind === "change" ? "border-brand/40" : "border-line")}>
              <div className="flex gap-3.5">
                <span className={cn("grid size-11 shrink-0 place-items-center rounded-full", u.kind === "change" ? "bg-brand text-white" : "bg-paper-2 text-ink")}>
                  <Icon className="size-5" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[17px] leading-snug font-semibold">{u.title}</p>
                  <p className="mt-1 text-[15px] leading-relaxed text-ink-2">{u.body}</p>
                  {u.change && (
                    <div className="mt-3 grid gap-2 text-[14px]">
                      <div className="rounded-2xl bg-paper-2/80 p-3.5">
                        <p className="eyebrow mb-1.5 text-muted">Before</p>
                        <ol className="space-y-1 text-muted line-through decoration-muted/50">
                          {u.change.before.map((l) => (
                            <li key={l}>{l}</li>
                          ))}
                        </ol>
                      </div>
                      <div className="rounded-2xl bg-pine-tint p-3.5">
                        <p className="eyebrow mb-1.5 text-pine">Now</p>
                        <ol className="space-y-1 font-medium text-ink">
                          {u.change.after.map((l) => (
                            <li key={l}>{l}</li>
                          ))}
                        </ol>
                      </div>
                    </div>
                  )}
                  {u.action && (
                    <button type="button" onClick={() => act(u)} className="mt-3 inline-flex items-center gap-1 text-[15px] font-semibold text-brand-deep hover:underline">
                      {u.action.label}
                      <ArrowRight className="size-4" aria-hidden />
                    </button>
                  )}
                </div>
              </div>
            </motion.li>
          );
        })}
      </ul>
      <p className="px-5 pb-8 text-[13.5px] text-muted">In this demo, updates are created on your device. Nothing is sent to anyone.</p>
    </Sheet>
  );
}
