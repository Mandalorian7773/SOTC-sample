"use client";

import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Check, ExternalLink, List, Map as MapIcon, TriangleAlert } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Photo } from "@/components/ui/photo";
import type { Stop, TourDay } from "@/domain/tour.schema";
import { dayColor, useTour, useTourUi } from "@/features/shell/tour-context";
import { cn } from "@/lib/cn";
import { formatClock } from "@/lib/format";
import { googleMapsUrl } from "@/lib/geo";
import { useIsDesktop } from "@/lib/use-media-query";
import { LazyTourMap } from "./lazy-map";

interface Entry {
  stop: Stop;
  day: TourDay;
  order: number;
}

const DESKTOP_PADDING = { top: 70, right: 70, bottom: 70, left: 480 };
const MOBILE_PADDING = { top: 84, right: 36, bottom: 230, left: 36 };

export function MapExplorer() {
  const { tour, progress } = useTour();
  const { openStop } = useTourUi();
  const params = useSearchParams();
  const isDesktop = useIsDesktop();

  const initialDay = Number(params.get("day"));
  const [selectedDay, setSelectedDay] = useState<number | null>(initialDay >= 1 && initialDay <= tour.days.length ? initialDay : null);
  const [selectedStopId, setSelectedStopId] = useState<string | null>(params.get("stop"));
  const [mapFailed, setMapFailed] = useState(false);
  const [view, setView] = useState<"map" | "list">("map");

  const entries = useMemo<Entry[]>(() => tour.days.flatMap((day) => day.stops.map((stop, i) => ({ stop, day, order: i + 1 }))), [tour]);
  const visible = useMemo(() => entries.filter((e) => selectedDay === null || e.day.dayNumber === selectedDay), [entries, selectedDay]);
  const activeDay = selectedDay ? tour.days[selectedDay - 1] : null;

  // Keep the address bar shareable without triggering a navigation.
  useEffect(() => {
    const q = new URLSearchParams();
    if (selectedDay) q.set("day", String(selectedDay));
    if (selectedStopId) q.set("stop", selectedStopId);
    const next = `${window.location.pathname}${q.size ? `?${q}` : ""}`;
    if (next !== `${window.location.pathname}${window.location.search}`) window.history.replaceState(null, "", next);
  }, [selectedDay, selectedStopId]);

  /* ── Card ⇄ map synchronisation ── */
  const cardRefs = useRef(new Map<string, HTMLElement>());
  const railRef = useRef<HTMLDivElement>(null);
  const ignoreScrollUntil = useRef(0);

  const registerCard = useCallback((stopId: string, node: HTMLElement | null) => {
    if (node) cardRefs.current.set(stopId, node);
    else cardRefs.current.delete(stopId);
  }, []);

  const revealCard = useCallback((stopId: string) => {
    const el = cardRefs.current.get(stopId);
    if (!el) return;
    ignoreScrollUntil.current = Date.now() + 900;
    el.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }, []);

  const selectStop = useCallback(
    (stopId: string, source: "map" | "card" | "scroll") => {
      const entry = entries.find((e) => e.stop.id === stopId);
      if (!entry) return;
      setSelectedStopId(stopId);
      if (source !== "scroll") requestAnimationFrame(() => revealCard(stopId));
    },
    [entries, revealCard],
  );

  const chooseDay = (day: number | null) => {
    setSelectedDay(day);
    setSelectedStopId(null);
    ignoreScrollUntil.current = Date.now() + 600;
    railRef.current?.scrollTo({ left: 0, top: 0, behavior: "smooth" });
  };

  // On phones, swiping the card rail moves the map to the card that comes to rest in the centre.
  const scrollTimer = useRef<number>(0);
  const onRailScroll = () => {
    if (isDesktop) return;
    window.clearTimeout(scrollTimer.current);
    scrollTimer.current = window.setTimeout(() => {
      if (Date.now() < ignoreScrollUntil.current) return;
      const rail = railRef.current;
      if (!rail) return;
      const centre = rail.scrollLeft + rail.clientWidth / 2;
      let best: { id: string; d: number } | null = null;
      cardRefs.current.forEach((el, id) => {
        const d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - centre);
        if (!best || d < best.d) best = { id, d };
      });
      const winner = best as { id: string; d: number } | null;
      if (winner && winner.id !== selectedStopId) selectStop(winner.id, "scroll");
    }, 140);
  };

  useEffect(() => {
    const first = params.get("stop");
    if (first) requestAnimationFrame(() => revealCard(first));
    // Only on mount: later selection changes reveal their own cards.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const showList = mapFailed || view === "list";

  const dayChips = (
    <div className="no-scrollbar flex gap-1.5 overflow-x-auto" role="tablist" aria-label="Filter by day">
      <DayChip label="All" active={selectedDay === null} onClick={() => chooseDay(null)} />
      {tour.days.map((d) => (
        <DayChip key={d.dayNumber} label={`Day ${d.dayNumber}`} color={dayColor(d.dayNumber)} active={selectedDay === d.dayNumber} onClick={() => chooseDay(d.dayNumber)} />
      ))}
    </div>
  );

  const heading = (
    <div>
      <p className="eyebrow text-brand-deep">{activeDay ? `Day ${activeDay.dayNumber}` : "Map"}</p>
      <h1 className="font-display mt-1.5 text-[34px] leading-[1.02] font-light">{activeDay ? activeDay.title : "The whole trip"}</h1>
      <p className="mt-1.5 text-[15px] text-muted">
        {visible.length} places{activeDay ? "" : ` in ${tour.durationDays} days`}. Tap one to see it on the map.
      </p>
    </div>
  );

  const failureNotice = mapFailed && (
    <p className="flex items-start gap-2 rounded-2xl bg-amber-tint p-3.5 text-[13px] leading-snug text-ink-2" role="status">
      <TriangleAlert className="mt-0.5 size-4 shrink-0 text-amber" aria-hidden />
      The map could not load right now, so your trip is shown as a list. Every place still opens in Google Maps.
    </p>
  );

  return (
    <div className="fixed inset-x-0 top-[var(--nav-h)] bottom-[calc(var(--tab-h)+env(safe-area-inset-bottom,0px))] overflow-hidden bg-paper-2 md:bottom-0">
      {!mapFailed && (
        <div className={cn("absolute inset-0 isolate", showList && "invisible md:visible")}>
          <LazyTourMap
            tour={tour}
            selectedDay={selectedDay}
            selectedStopId={selectedStopId}
            visited={progress.visited}
            onSelectStop={(id) => selectStop(id, "map")}
            padding={isDesktop ? DESKTOP_PADDING : MOBILE_PADDING}
            className="absolute inset-0"
            onStatus={(s) => s === "error" && setMapFailed(true)}
            onCrash={() => setMapFailed(true)}
          />
        </div>
      )}

      {/* ── Desktop: floating side panel ── */}
      {isDesktop && (
      <aside className={cn("absolute top-4 bottom-4 left-4 z-10 hidden flex-col overflow-hidden rounded-[26px] border border-line bg-card/95 shadow-lift backdrop-blur-xl md:flex", mapFailed ? "right-4" : "w-[420px]")}>
        <div className="space-y-4 border-b border-line p-5">
          {heading}
          {dayChips}
          {failureNotice}
        </div>
        <div ref={isDesktop ? railRef : undefined} className={cn("min-h-0 flex-1 overflow-y-auto p-3", mapFailed && "grid content-start gap-x-3 lg:grid-cols-2")}>
          <StopList entries={visible} grouped={selectedDay === null} selectedStopId={selectedStopId} visited={progress.visited} onSelect={(id) => selectStop(id, "card")} onOpen={openStop} register={registerCard} />
        </div>
        <p className="border-t border-line px-5 py-3 text-[13.5px] text-muted">The dotted lines show the order of the visit, not the road.</p>
      </aside>
      )}

      {/* ── Phone: chips on top, card rail at the bottom ── */}
      {!isDesktop && (
      <div className="absolute inset-x-0 top-0 z-10 flex items-center gap-2 bg-gradient-to-b from-paper/95 via-paper/70 to-transparent px-3 pt-3 pb-6 md:hidden">
        <div className="min-w-0 flex-1 rounded-full bg-card/95 p-1 shadow-card backdrop-blur">{dayChips}</div>
        {!mapFailed && (
          <button type="button" onClick={() => setView(view === "map" ? "list" : "map")} className="grid size-11 shrink-0 place-items-center rounded-full bg-card/95 shadow-card backdrop-blur" aria-label={view === "map" ? "Show stops as a list" : "Show the map"}>
            {view === "map" ? <List className="size-5" /> : <MapIcon className="size-5" />}
          </button>
        )}
      </div>
      )}

      {isDesktop ? null : showList ? (
        <div className="absolute inset-0 overflow-y-auto bg-paper px-3 pt-20 pb-6 md:hidden">
          <div className="space-y-3 px-2 pb-4">
            {heading}
            {failureNotice}
          </div>
          <StopList entries={visible} grouped={selectedDay === null} selectedStopId={selectedStopId} visited={progress.visited} onSelect={(id) => openStop(id)} onOpen={openStop} />
        </div>
      ) : (
        <div className="absolute inset-x-0 bottom-0 z-10 md:hidden">
                    <div ref={!isDesktop ? railRef : undefined} onScroll={onRailScroll} className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-[9vw] pt-2 pb-6">
            {visible.map((e) => (
              <RailCard key={e.stop.id} entry={e} active={e.stop.id === selectedStopId} visited={Boolean(progress.visited[e.stop.id])} onSelect={() => selectStop(e.stop.id, "card")} onOpen={() => openStop(e.stop.id)} register={registerCard} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function DayChip({ label, active, color, onClick }: { label: string; active: boolean; color?: string; onClick(): void }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn("relative flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-[15px] font-medium whitespace-nowrap transition-colors", active ? "text-white" : "text-ink-2 hover:bg-ink/[0.06]")}
    >
      {active && <motion.span layoutId="map-day-chip" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
      {color && <span className="relative size-2 rounded-full" style={{ background: color }} aria-hidden />}
      <span className="relative">{label}</span>
    </button>
  );
}

function Badge({ order, color, visited, active }: { order: number; color: string; visited: boolean; active?: boolean }) {
  return (
    <span className={cn("relative grid size-7 shrink-0 place-items-center rounded-full font-mono text-[11.5px] font-semibold text-white transition-transform", active && "scale-110")} style={{ background: color }}>
      {order}
      {visited && (
        <span className="absolute -top-1 -right-1 grid size-3.5 place-items-center rounded-full bg-pine ring-2 ring-card">
          <Check className="size-2.5 text-white" strokeWidth={4} aria-hidden />
        </span>
      )}
    </span>
  );
}

function StopList({ entries, grouped, selectedStopId, visited, onSelect, onOpen, register }: { entries: Entry[]; grouped: boolean; selectedStopId: string | null; visited: Record<string, boolean>; onSelect(id: string): void; onOpen(id: string): void; register?(stopId: string, node: HTMLElement | null): void }) {
  if (entries.length === 0) return <p className="p-6 text-center text-[14px] text-muted">No mapped stops for this day.</p>;
  return (
    <ol className="space-y-1">
      {entries.map((e, i) => {
        const active = e.stop.id === selectedStopId;
        const color = dayColor(e.day.dayNumber);
        const newDay = grouped && (i === 0 || entries[i - 1].day.dayNumber !== e.day.dayNumber);
        return (
          <li
            key={e.stop.id}
            ref={(node) => register?.(e.stop.id, node)}
          >
            {newDay && (
              <p className="flex items-center gap-2 px-2 pt-5 pb-2 text-[14px] font-semibold text-muted">
                <span className="size-2 rounded-full" style={{ background: color }} aria-hidden />
                Day {e.day.dayNumber}: {e.day.title}
              </p>
            )}
            <div className={cn("overflow-hidden rounded-2xl border transition-colors duration-300", active ? "border-line-strong bg-paper" : "border-transparent hover:bg-paper/80")}>
              <button type="button" onClick={() => onSelect(e.stop.id)} aria-expanded={active} className="flex w-full items-center gap-3 p-2.5 text-left">
                <Badge order={e.order} color={color} visited={Boolean(visited[e.stop.id])} active={active} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[16.5px] font-semibold">{e.stop.title}</span>
                  <span className="block truncate text-[14px] text-muted">{e.stop.time ? `Around ${formatClock(e.stop.time)}` : `Day ${e.day.dayNumber}`}</span>
                </span>
                {e.stop.images[0] && <Photo media={e.stop.images[0]} sizes="56px" className="size-12 shrink-0 rounded-xl" />}
              </button>
              <AnimatePresence initial={false}>
                {active && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }} className="overflow-hidden">
                    <div className="px-2.5 pb-2.5">
                      {e.stop.images[0] && <Photo media={e.stop.images[0]} sizes="400px" className="aspect-[16/9] w-full rounded-xl" />}
                      <p className="mt-3 px-0.5 text-[16px] leading-relaxed text-ink-2">{e.stop.summary}</p>
                      <div className="mt-3 flex gap-2">
                        <button type="button" onClick={() => onOpen(e.stop.id)} className="inline-flex h-12 flex-1 items-center justify-center gap-1.5 rounded-full bg-ink text-[15.5px] font-semibold text-white hover:bg-night-2">
                          More about this place
                          <ArrowUpRight className="size-4" aria-hidden />
                        </button>
                        {e.stop.location && (
                          <a href={googleMapsUrl(e.stop.location.coordinates)} target="_blank" rel="noreferrer" className="inline-flex h-12 items-center gap-1.5 rounded-full border border-line-strong px-4 text-[15.5px] font-semibold hover:bg-paper-2">
                            <ExternalLink className="size-3.5" aria-hidden />
                            Google Maps
                          </a>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function RailCard({ entry, active, visited, onSelect, onOpen, register }: { entry: Entry; active: boolean; visited: boolean; onSelect(): void; onOpen(): void; register?(stopId: string, node: HTMLElement | null): void }) {
  const { stop, day, order } = entry;
  const color = dayColor(day.dayNumber);
  return (
    <motion.article
      ref={(node) => register?.(stop.id, node)}
      animate={{ y: active ? -6 : 0, scale: active ? 1 : 0.96 }}
      transition={{ type: "spring", stiffness: 360, damping: 30 }}
      className={cn("w-[82vw] max-w-[360px] shrink-0 snap-center overflow-hidden rounded-[22px] border bg-card shadow-lift", active ? "border-ink/25" : "border-line")}
    >
      <div className="flex gap-3 p-3">
        <button type="button" onClick={onSelect} className="relative shrink-0" aria-label={`Show ${stop.title} on the map`}>
          {stop.images[0] ? <Photo media={stop.images[0]} sizes="96px" className="size-[92px] rounded-2xl" /> : <span className="block size-[92px] rounded-2xl bg-paper-2" />}
          <span className="absolute top-1.5 left-1.5">
            <Badge order={order} color={color} visited={visited} />
          </span>
        </button>
        <div className="flex min-w-0 flex-1 flex-col">
          <p className="truncate text-[13px] font-semibold text-muted">
            Day {day.dayNumber} · Stop {order}
          </p>
          <button type="button" onClick={onSelect} className="mt-0.5 text-left">
            <h2 className="font-display line-clamp-1 text-[23px] leading-tight">{stop.title}</h2>
          </button>
          <p className="mt-0.5 line-clamp-1 text-[14px] text-muted">{stop.summary}</p>
          <div className="mt-auto flex gap-1.5 pt-2">
            <button type="button" onClick={onOpen} className="inline-flex h-10 flex-1 items-center justify-center rounded-full bg-ink text-[14.5px] font-semibold text-white">
              More
            </button>
            {stop.location && (
              <a href={googleMapsUrl(stop.location.coordinates)} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-1 rounded-full border border-line-strong px-3.5 text-[14.5px] font-semibold" aria-label={`Open ${stop.title} in Google Maps`}>
                <ExternalLink className="size-3.5" aria-hidden />
                Maps
              </a>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}
