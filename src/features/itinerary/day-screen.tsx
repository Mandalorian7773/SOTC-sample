"use client";

import Link from "next/link";
import { ViewTransition, useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowLeft, ArrowRight, BedDouble, Check, Moon, Sun, Sunrise, Users, Utensils, Zap } from "lucide-react";
import { EASE, RevealPhoto, Rise, SplitText } from "@/components/ui/motion";
import { Photo } from "@/components/ui/photo";
import type { DayPeriod, Stop, TourDay } from "@/domain/tour.schema";
import { LazyTourMap } from "@/features/map/lazy-map";
import { dayColor, useTour, useTourUi } from "@/features/shell/tour-context";
import { cn } from "@/lib/cn";
import { formatClock, pad2, periodLabel } from "@/lib/format";

const PERIOD_ICON: Record<DayPeriod, typeof Sun> = { morning: Sunrise, afternoon: Sun, evening: Moon };
const DAY_MAP_PADDING = { top: 44, right: 44, bottom: 44, left: 44 };

export function DayScreen({ dayNumber }: { dayNumber: number }) {
  const { tour } = useTour();
  const day = tour.days[dayNumber - 1];
  if (!day) return null;
  return (
    <article>
      <DayHero day={day} />
      <DayStrip current={day.dayNumber} />
      <Intro day={day} />
      <Stops day={day} />
      <DayMap day={day} />
      <NextDay day={day} />
    </article>
  );
}

/* ─────────────────────────────── Header ─────────────────────────────── */

function DayHero({ day }: { day: TourDay }) {
  const { tour } = useTour();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const prev = tour.days[day.dayNumber - 2];
  const next = tour.days[day.dayNumber];
  const base = `/tour/${tour.slug}/day`;
  const arrow = "grid size-14 place-items-center rounded-full border border-white/35 bg-night/30 backdrop-blur-md transition hover:bg-white hover:text-night";
  return (
    <header ref={ref} className="relative flex h-[82svh] max-h-[860px] min-h-[540px] flex-col justify-end overflow-hidden bg-night text-white">
      <motion.div className="absolute inset-0" style={{ y }}>
        <ViewTransition name={`day-cover-${tour.slug}-${day.dayNumber}`} share="cover-morph" default="none">
          <div className="absolute inset-0">
            <Photo media={day.cover} sizes="100vw" eager className="absolute inset-0 bg-night" />
          </div>
        </ViewTransition>
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-t from-night via-night/25 to-night/15" aria-hidden />

      <span aria-hidden className="font-display text-outline pointer-events-none absolute top-[calc(var(--nav-h)+8px)] right-4 text-[40vw] leading-[0.8] font-light text-white/40 md:right-10 md:text-[24vw]">
        {pad2(day.dayNumber)}
      </span>

      <div className="relative mx-auto w-full max-w-[1500px] px-5 pb-9 md:px-10 md:pb-14">
        <p className="eyebrow text-white/85">
          Day {day.dayNumber} of {tour.durationDays} · {day.kicker}
        </p>
        <h1 key={day.dayNumber} className="mt-3">
          <SplitText text={day.title} delay={0.15} className="font-display block text-[15vw] leading-[0.92] font-light md:text-[9.5vw] xl:text-[150px]" />
        </h1>
        <div className="mt-7 flex items-center gap-3">
          {prev && (
            <Link href={`${base}/${prev.dayNumber}`} aria-label={`Previous day: ${prev.title}`} className={arrow}>
              <ArrowLeft className="size-6" />
            </Link>
          )}
          {next && (
            <Link href={`${base}/${next.dayNumber}`} aria-label={`Next day: ${next.title}`} className={arrow}>
              <ArrowRight className="size-6" />
            </Link>
          )}
          <span className="ml-2 text-[17px] text-white/80">{day.regionLabel}</span>
        </div>
      </div>
    </header>
  );
}

function DayStrip({ current }: { current: number }) {
  const { tour, progress, stats } = useTour();
  const listRef = useRef<HTMLOListElement>(null);
  // Keep the current day in view inside the strip.
  useEffect(() => {
    const list = listRef.current;
    const active = list?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!list || !active) return;
    list.scrollTo({ left: active.offsetLeft - (list.clientWidth - active.offsetWidth) / 2, behavior: "smooth" });
  }, [current]);
  return (
    <nav aria-label="Days" className="sticky top-[var(--nav-h)] z-[900] border-b border-line bg-paper/92 backdrop-blur-xl">
      <ol ref={listRef} className="no-scrollbar relative mx-auto flex max-w-[1500px] gap-1.5 overflow-x-auto px-4 py-3 md:px-9">
        {tour.days.map((d) => {
          const active = d.dayNumber === current;
          const done = stats.days[d.dayNumber - 1].complete;
          const today = progress.preview.phase === "during" && progress.preview.dayNumber === d.dayNumber;
          return (
            <li key={d.dayNumber} className="shrink-0">
              <Link
                href={`/tour/${tour.slug}/day/${d.dayNumber}`}
                aria-current={active ? "page" : undefined}
                scroll={false}
                onClick={() => window.scrollTo({ top: 0 })}
                className={cn("relative flex h-12 items-center gap-2.5 rounded-full pr-5 pl-2 text-[15.5px] font-medium transition-colors", active ? "text-white" : "text-ink-2 hover:bg-ink/[0.05]")}
              >
                {active && <motion.span layoutId="day-strip-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                <span className={cn("relative grid size-8 place-items-center rounded-full text-[14px] font-semibold", done ? "bg-pine text-white" : active ? "bg-white/15" : "bg-paper-3/80")}>{done ? <Check className="size-4" strokeWidth={3} aria-label="Done" /> : d.dayNumber}</span>
                <span className="relative whitespace-nowrap">{active || today ? d.title : `Day ${d.dayNumber}`}</span>
                {today && <span className={cn("relative rounded-full px-2 py-0.5 text-[12px] font-semibold", active ? "bg-brand text-white" : "bg-brand-tint text-brand-deep")}>Today</span>}
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/* ─────────────────────── Story and the day at a glance ─────────────────────── */

function Intro({ day }: { day: TourDay }) {
  const { baseTour, progress } = useTour();
  const { openPanel } = useTourUi();
  const changed = progress.changeApplied && baseTour.demoChange?.dayNumber === day.dayNumber ? baseTour.demoChange : null;
  const meals = [
    ["Breakfast", day.meals.breakfast],
    ["Lunch", day.meals.lunch],
    ["Dinner", day.meals.dinner],
  ].filter((m): m is [string, string] => Boolean(m[1]));

  return (
    <section className="mx-auto max-w-[1500px] px-5 py-14 md:px-10 md:py-24">
      {changed && (
        <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }} className="mb-10 flex gap-4 rounded-3xl border border-brand/35 bg-brand-tint p-5 md:p-6" role="status">
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-brand text-white">
            <Zap className="size-5" aria-hidden />
          </span>
          <div>
            <p className="text-[19px] font-semibold">This day has changed</p>
            <p className="mt-1 text-[16.5px] leading-snug text-ink-2">{changed.headline}</p>
            <button type="button" onClick={() => openPanel("updates")} className="mt-2 text-[16px] font-semibold text-brand-deep hover:underline">
              See what changed
            </button>
          </div>
        </motion.div>
      )}

      <div className="grid gap-12 lg:grid-cols-[1.25fr_1fr] lg:gap-20">
        <Rise>
          <p className="font-display text-[7vw] leading-[1.22] font-light md:text-[3.1vw] xl:text-[44px]">{day.story}</p>
        </Rise>

        <Rise delay={0.1} className="self-start overflow-hidden rounded-[28px] border border-line bg-card">
          {day.meetingPoint && (
            <Glance icon={<Users className="size-6" />} label="Meet">
              {day.meetingPoint.label}
              {day.meetingPoint.time && <span className="text-muted"> at {day.meetingPoint.time}</span>}
            </Glance>
          )}
          <Glance icon={<Utensils className="size-6" />} label="Meals included">
            <ul className="space-y-1">
              {meals.map(([name, note]) => (
                <li key={name}>
                  {name} <span className="text-muted">· {note}</span>
                </li>
              ))}
            </ul>
          </Glance>
          {day.stay && (
            <Glance icon={<BedDouble className="size-6" />} label="Tonight">
              Hotel in {day.stay}
            </Glance>
          )}
          {day.remember.length > 0 && (
            <div className="bg-ink p-6 text-white md:p-7">
              <p className="eyebrow text-brass-light">Remember</p>
              <ul className="mt-3 space-y-2.5">
                {day.remember.map((r) => (
                  <li key={r} className="flex gap-3 text-[17px] leading-snug">
                    <Check className="mt-1 size-[18px] shrink-0 text-brass-light" aria-hidden />
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Rise>
      </div>
    </section>
  );
}

function Glance({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-4 border-b border-line p-6 md:p-7">
      <span className="grid size-12 shrink-0 place-items-center rounded-full bg-paper-2 text-ink">{icon}</span>
      <div className="min-w-0">
        <p className="eyebrow text-muted">{label}</p>
        <div className="mt-1.5 text-[18px] leading-snug font-medium">{children}</div>
      </div>
    </div>
  );
}

/* ─────────────────────────────── Places ─────────────────────────────── */

function Stops({ day }: { day: TourDay }) {
  const periods = (["morning", "afternoon", "evening"] as const).filter((p) => day.stops.some((s) => s.period === p));
  return (
    <section aria-label="Places you visit" className="mx-auto max-w-[1500px] px-5 md:px-10">
      {periods.map((period) => {
        const Icon = PERIOD_ICON[period];
        return (
          <div key={period} className="border-t border-line-strong pt-8 pb-6 md:pt-12 md:pb-10">
            <h2 className="flex items-center gap-3 text-[20px] font-semibold md:text-[22px]">
              <Icon className="size-6 text-brand" aria-hidden />
              {periodLabel[period]}
            </h2>
            <ol className="mt-8 space-y-16 md:mt-12 md:space-y-28">
              {day.stops
                .filter((s) => s.period === period)
                .map((stop) => (
                  <StopRow key={stop.id} stop={stop} day={day} order={day.stops.findIndex((s) => s.id === stop.id) + 1} />
                ))}
            </ol>
          </div>
        );
      })}
    </section>
  );
}

function StopRow({ stop, day, order }: { stop: Stop; day: TourDay; order: number }) {
  const { progress, toggleVisited } = useTour();
  const { openStop } = useTourUi();
  const visited = Boolean(progress.visited[stop.id]);
  const flip = order % 2 === 0;
  return (
    <li className="grid items-center gap-7 md:grid-cols-2 md:gap-16">
      <button type="button" onClick={() => openStop(stop.id)} data-cursor="View" aria-label={`More about ${stop.title}`} className={cn("group block overflow-hidden rounded-[28px] text-left", flip && "md:order-2")}>
        <RevealPhoto media={stop.images[0]} sizes="(min-width: 768px) 46vw, 92vw" className="aspect-[4/3] w-full rounded-[28px] md:aspect-[5/4]" />
      </button>

      <Rise className="min-w-0">
        <div className="flex items-center gap-4">
          <span className="font-display text-[72px] leading-[0.8] font-light md:text-[110px]" style={{ color: dayColor(day.dayNumber) }}>
            {order}
          </span>
          {stop.time && <span className="rounded-full bg-paper-2 px-4 py-1.5 text-[16px] font-medium">Around {formatClock(stop.time)}</span>}
        </div>
        <h3 className="font-display mt-5 text-[10vw] leading-[1] font-light md:text-[4.2vw] xl:text-[62px]">{stop.title}</h3>
        <p className="mt-4 max-w-lg text-[19px] leading-relaxed text-ink-2">{stop.summary}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <button type="button" onClick={() => openStop(stop.id)} className="group inline-flex h-14 items-center gap-2.5 rounded-full bg-ink px-7 text-[17px] font-semibold text-white transition-colors hover:bg-night-2">
            More about this place
            <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden />
          </button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => toggleVisited(stop.id)}
            aria-pressed={visited}
            className={cn("inline-flex h-14 items-center gap-2.5 rounded-full border px-6 text-[17px] font-semibold transition-colors", visited ? "border-pine/30 bg-pine-tint text-pine" : "border-line-strong hover:bg-card")}
          >
            <span className={cn("grid size-7 place-items-center rounded-full border-2", visited ? "border-pine bg-pine text-white" : "border-line-strong")}>{visited && <Check className="size-4" strokeWidth={3.5} aria-hidden />}</span>
            {visited ? "Visited" : "I've been here"}
          </motion.button>
        </div>
      </Rise>
    </li>
  );
}

/* ─────────────────────────────── Day map ─────────────────────────────── */

function DayMap({ day }: { day: TourDay }) {
  const { tour, progress } = useTour();
  const { openStop } = useTourUi();
  const [failed, setFailed] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  if (failed) return null;
  return (
    <section className="mx-auto max-w-[1500px] px-5 py-16 md:px-10 md:py-24">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <h2 className="font-display text-[9vw] leading-none font-light md:text-[4vw] xl:text-[60px]">Today on the map</h2>
        <Link href={`/tour/${tour.slug}/map?day=${day.dayNumber}`} className="group inline-flex h-14 items-center gap-2.5 rounded-full border border-line-strong px-7 text-[17px] font-semibold transition-colors hover:bg-card">
          Open the full map
          <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden />
        </Link>
      </div>
      <div className="relative isolate h-[380px] overflow-hidden rounded-[28px] border border-line md:h-[520px]">
        <LazyTourMap
          tour={tour}
          selectedDay={day.dayNumber}
          selectedStopId={selected}
          visited={progress.visited}
          onSelectStop={(id) => {
            setSelected(id);
            openStop(id);
          }}
          padding={DAY_MAP_PADDING}
          className="absolute inset-0"
          onStatus={(s) => s === "error" && setFailed(true)}
          onCrash={() => setFailed(true)}
        />
      </div>
      <p className="mt-3 text-[15px] text-muted">Tap a number to read about that place. The dotted lines show the order of the day, not the road.</p>
    </section>
  );
}

/* ─────────────────────────────── Next day ─────────────────────────────── */

function NextDay({ day }: { day: TourDay }) {
  const { tour } = useTour();
  const next = tour.days[day.dayNumber];
  const href = next ? `/tour/${tour.slug}/day/${next.dayNumber}` : `/tour/${tour.slug}/passport`;
  return (
    <section className="mx-auto max-w-[1500px] px-5 pb-20 md:px-10 md:pb-28">
      <Link href={href} data-cursor={next ? "Next day" : "Open"} className="group relative flex min-h-[340px] items-end overflow-hidden rounded-[32px] bg-night text-white md:min-h-[460px]">
        {next && (
          <ViewTransition name={`day-cover-${tour.slug}-${next.dayNumber}`} share="cover-morph" default="none">
            <div className="absolute inset-0">
              <Photo media={next.cover} sizes="(min-width: 1500px) 1420px, 100vw" className="absolute inset-0 bg-night" imgClassName="transition-transform duration-[1600ms] ease-out group-hover:scale-[1.05]" />
            </div>
          </ViewTransition>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-night/90 via-night/30 to-transparent" aria-hidden />
        <div className="relative flex w-full items-end justify-between gap-6 p-7 md:p-12">
          <div>
            <p className="eyebrow text-white/80">{next ? `Next · Day ${next.dayNumber}` : "The last page"}</p>
            <p className="font-display mt-3 text-[11vw] leading-[0.98] font-light md:text-[6vw] xl:text-[92px]">{next ? next.title : "See your passport"}</p>
          </div>
          <span className="grid size-16 shrink-0 place-items-center rounded-full bg-white text-ink transition-transform group-hover:translate-x-1.5 md:size-20">
            <ArrowRight className="size-7" aria-hidden />
          </span>
        </div>
      </Link>
    </section>
  );
}
