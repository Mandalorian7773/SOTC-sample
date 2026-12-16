"use client";

import Link from "next/link";
import { ViewTransition, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowRight, Check, Map as MapIcon } from "lucide-react";
import { EASE, Magnetic, Marquee, Rise, ScrollWords, SplitText } from "@/components/ui/motion";
import { Photo } from "@/components/ui/photo";
import { Stamp } from "@/components/ui/stamp";
import { LazyTourMap } from "@/features/map/lazy-map";
import { useTour } from "@/features/shell/tour-context";
import { cn } from "@/lib/cn";
import { numberWord, pad2 } from "@/lib/format";
import { useIsDesktop } from "@/lib/use-media-query";

export function OverviewScreen() {
  return (
    <>
      <Hero />
      <Statement />
      <Days />
      <MapTeaser />
      <PassportTeaser />
      <Included />
    </>
  );
}

/* ─────────────────────────────── Opening ─────────────────────────────── */

function Hero() {
  const { tour, progress, stats } = useTour();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  // As the page scrolls, the full-screen photo settles into a framed picture.
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.9]);
  const radius = useTransform(scrollYProgress, [0, 1], [0, 36]);
  const lift = useTransform(scrollYProgress, [0, 1], ["0%", "-18%"]);

  const base = `/tour/${tour.slug}`;
  const [lead, ...rest] = tour.title.split(": ");
  const { phase, dayNumber } = progress.preview;
  const status =
    phase === "before"
      ? { line: "Your trip is ready to explore", cta: "Start with Day 1", href: `${base}/day/1` }
      : phase === "after"
        ? { line: "Welcome home", cta: "Open your passport", href: `${base}/passport` }
        : { line: `You are on Day ${dayNumber} of ${tour.durationDays}`, cta: `Open Day ${dayNumber}`, href: `${base}/day/${dayNumber}` };

  return (
    <section ref={ref} className="relative h-[calc(118svh-var(--tab-h))] bg-paper md:h-[125svh]">
      <div className="sticky top-0 h-[calc(100svh-var(--tab-h)-env(safe-area-inset-bottom,0px))] overflow-hidden md:h-[100svh]">
        <motion.div className="absolute inset-0 overflow-hidden bg-night" style={{ scale, borderRadius: radius }}>
          <Photo media={tour.cover} sizes="100vw" eager className="animate-kenburns absolute inset-0 bg-night" />
          <div className="absolute inset-0 bg-gradient-to-t from-night via-night/25 to-night/10" aria-hidden />

          <motion.div style={{ y: lift }} className="absolute inset-x-0 bottom-0 mx-auto max-w-[1500px] px-5 pb-7 text-white md:px-10 md:pb-12">
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 1 }} className="eyebrow text-white/80">
              {tour.durationDays} days · {tour.destination}
            </motion.p>
            <h1 className="mt-3" aria-label={tour.title}>
              <SplitText text={lead} delay={0.9} className="font-display block text-[21vw] leading-[0.86] font-light md:text-[17vw] xl:text-[250px]" />
              {rest.length > 0 && <SplitText text={rest.join(": ")} delay={1.1} className="font-display mt-1 block text-[8.6vw] leading-[1.05] font-light italic text-white/90 md:text-[4.4vw] xl:text-[64px]" />}
            </h1>

            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE, delay: 1.4 }} className="mt-7 flex flex-col gap-5 md:mt-9 md:flex-row md:items-end md:justify-between">
              <div className="max-w-md">
                <p className="text-[19px] font-medium md:text-[21px]">{status.line}</p>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/25" role="img" aria-label={`${stats.stopsVisited} of ${stats.stopsTotal} places visited`}>
                  <motion.div className="h-full rounded-full bg-white" initial={{ width: 0 }} animate={{ width: `${stats.journeyRatio * 100}%` }} transition={{ duration: 1.4, ease: EASE, delay: 1.7 }} />
                </div>
                <p className="mt-2 text-[15px] text-white/75">
                  {stats.stopsVisited} of {stats.stopsTotal} places visited
                </p>
              </div>
              <div className="flex gap-3">
                <Magnetic className="flex-1 md:flex-none">
                  <Link href={status.href} className="group flex h-16 items-center justify-center gap-3 rounded-full bg-brand px-8 text-[18px] font-semibold text-white transition-colors hover:bg-brand-deep">
                    {status.cta}
                    <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden />
                  </Link>
                </Magnetic>
                <Link href={`${base}/map`} className="flex h-16 items-center justify-center gap-2 rounded-full border border-white/40 px-6 text-[18px] font-semibold text-white transition-colors hover:bg-white/15">
                  <MapIcon className="size-5" aria-hidden />
                  Map
                </Link>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

function Statement() {
  const { tour } = useTour();
  return (
    <section className="mx-auto max-w-[1300px] px-5 py-20 md:px-10 md:py-36">
      <p className="eyebrow text-brand-deep">The journey</p>
      <ScrollWords text={tour.overview} className="font-display mt-5 text-[9vw] leading-[1.08] font-light md:text-[5.4vw] xl:text-[76px]" />
    </section>
  );
}

/* ─────────────────────────── Day-by-day gallery ─────────────────────────── */

function DayCard({ dayNumber }: { dayNumber: number }) {
  const { tour, progress, stats } = useTour();
  const day = tour.days[dayNumber - 1];
  const p = stats.days[dayNumber - 1];
  const today = progress.preview.phase === "during" && progress.preview.dayNumber === dayNumber;
  return (
    <Link href={`/tour/${tour.slug}/day/${dayNumber}`} data-cursor="Open" className="group relative block h-full overflow-hidden rounded-[28px] bg-night text-white">
      <ViewTransition name={`day-cover-${tour.slug}-${dayNumber}`} share="cover-morph" default="none">
        <div className="absolute inset-0">
          <Photo media={day.cover} sizes="(min-width: 768px) 480px, 82vw" className="absolute inset-0 bg-night" imgClassName="transition-transform duration-[1400ms] ease-out group-hover:scale-[1.06]" />
        </div>
      </ViewTransition>
      <div className="absolute inset-0 bg-gradient-to-t from-night/90 via-night/10 to-night/30" aria-hidden />
      <div className="absolute inset-x-6 top-5 flex items-start justify-between">
        <span className="font-display text-outline text-[110px] leading-[0.8] font-light text-white/85 md:text-[150px]">{pad2(dayNumber)}</span>
        {(today || p.complete) && (
          <span className={cn("mt-2 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[14px] font-semibold", today ? "bg-brand text-white" : "bg-white text-pine")}>
            {p.complete && <Check className="size-4" strokeWidth={3} aria-hidden />}
            {today ? "Today" : "Done"}
          </span>
        )}
      </div>
      <div className="absolute inset-x-6 bottom-6">
        <p className="eyebrow text-white/75">{day.kicker}</p>
        <h3 className="font-display mt-2 text-[34px] leading-[1.02] md:text-[44px]">{day.title}</h3>
        <p className="mt-3 flex items-center gap-2 text-[16px] font-medium text-white/85">
          {day.stops.length} places
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
        </p>
      </div>
    </Link>
  );
}

function DaysHeading() {
  const { tour } = useTour();
  return (
    <div className="mx-auto flex w-full max-w-[1500px] items-end justify-between gap-6 px-5 md:px-10">
      <div>
        <p className="eyebrow text-brand-deep">Day by day</p>
        <h2 className="font-display mt-3 text-[13vw] leading-[0.95] font-light md:text-[7vw] xl:text-[104px]">{numberWord(tour.durationDays)} days</h2>
      </div>
      <p className="hidden max-w-xs pb-3 text-[17px] text-muted md:block">Each day opens like a chapter. Tap one to see where you go and what to remember.</p>
    </div>
  );
}

function Days() {
  const isDesktop = useIsDesktop();
  const reduce = useReducedMotion();
  return isDesktop && !reduce ? <PinnedDays /> : <SwipeDays />;
}

/** Phones (and reduced motion): an ordinary sideways swipe. */
function SwipeDays() {
  const { tour } = useTour();
  return (
    <section id="days" className="py-6 md:py-10">
      <DaysHeading />
      <div className="no-scrollbar mt-7 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 md:px-10">
        {tour.days.map((d) => (
          <div key={d.dayNumber} className="h-[62svh] max-h-[560px] min-h-[420px] w-[82vw] max-w-[440px] shrink-0 snap-center">
            <DayCard dayNumber={d.dayNumber} />
          </div>
        ))}
      </div>
    </section>
  );
}

/** Desktop: the section holds still while the days glide past sideways. */
function PinnedDays() {
  const { tour } = useTour();
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [travel, setTravel] = useState(0);
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const measure = () => setTravel(Math.max(0, el.scrollWidth - window.innerWidth));
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -travel]);

  return (
    <section id="days" ref={section} style={{ height: `calc(100vh + ${travel}px)` }}>
      <div className="sticky top-0 flex h-screen flex-col justify-center gap-8 overflow-hidden pt-[var(--nav-h)]">
        <DaysHeading />
        <motion.div ref={track} style={{ x }} className="flex w-max gap-6 px-10">
          {tour.days.map((d) => (
            <div key={d.dayNumber} className="h-[58vh] min-h-[400px] w-[30vw] max-w-[500px] min-w-[360px] shrink-0">
              <DayCard dayNumber={d.dayNumber} />
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

/* ─────────────────────────────── Map ─────────────────────────────── */

const PREVIEW_PADDING = { top: 40, right: 40, bottom: 40, left: 40 };

function MapTeaser() {
  const { tour, progress } = useTour();
  const [failed, setFailed] = useState(false);
  const places = tour.destination.split(" · ");
  return (
    <section className="py-16 md:py-28">
      <Marquee items={places} className="font-display text-outline text-[18vw] leading-none font-light text-ink/70 md:text-[11vw]" />
      <div className="mx-auto mt-10 grid max-w-[1500px] gap-8 px-5 md:mt-16 md:grid-cols-[1fr_1.5fr] md:items-center md:gap-14 md:px-10">
        <Rise>
          <p className="eyebrow text-brand-deep">The map</p>
          <h2 className="font-display mt-3 text-[11vw] leading-[0.98] font-light md:text-[5vw] xl:text-[72px]">See the whole trip in one look</h2>
          <p className="mt-5 max-w-md text-[18px] leading-relaxed text-ink-2">Every place is pinned where it really is. Tap a pin to read about it, or follow one day from start to finish.</p>
          <Magnetic className="mt-8">
            <Link href={`/tour/${tour.slug}/map`} className="group inline-flex h-16 items-center gap-3 rounded-full bg-ink px-8 text-[18px] font-semibold text-white transition-colors hover:bg-night-2">
              Open the map
              <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
          </Magnetic>
        </Rise>
        <Rise delay={0.1} className="relative isolate aspect-[4/3] overflow-hidden rounded-[28px] bg-paper-2 md:aspect-[16/11]">
          {failed ? (
            <div className="absolute inset-0 grid place-items-center p-8 text-center text-[16px] text-muted">The map could not load right now. Your trip is still listed day by day.</div>
          ) : (
            <LazyTourMap tour={tour} selectedDay={null} selectedStopId={null} visited={progress.visited} interactive={false} padding={PREVIEW_PADDING} className="absolute inset-0" onStatus={(s) => s === "error" && setFailed(true)} onCrash={() => setFailed(true)} />
          )}
          <Link href={`/tour/${tour.slug}/map`} data-cursor="Explore" className="absolute inset-0 z-[500]" aria-label="Open the map" />
        </Rise>
      </div>
    </section>
  );
}

/* ─────────────────────────────── Passport ─────────────────────────────── */

function PassportTeaser() {
  const { tour, stats } = useTour();
  const earned = stats.stamps.filter((s) => s.earned).slice(-3);
  const upcoming = stats.stamps.filter((s) => !s.earned).slice(0, 5 - earned.length);
  return (
    <section className="bg-night text-white">
      <div className="mx-auto grid max-w-[1500px] gap-10 px-5 py-20 md:grid-cols-2 md:items-center md:px-10 md:py-32">
        <div className="flex flex-wrap items-center justify-center gap-3 rounded-[28px] bg-paper p-8 md:gap-5 md:p-12">
          {[...earned, ...upcoming].map((s, i) => (
            <motion.div key={s.stop.id} initial={{ opacity: 0, scale: s.earned ? 1.8 : 1, rotate: s.earned ? -20 : 0 }} whileInView={{ opacity: 1, scale: 1, rotate: 0 }} viewport={{ once: true, margin: "-10% 0px" }} transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.12 * i }}>
              <Stamp seed={s.stop.id} label={s.stop.stamp!.label} caption={`Day ${pad2(s.day.dayNumber)} · ${tour.country}`} motif={s.stop.stamp!.motif} earned={s.earned} size={138} />
            </motion.div>
          ))}
        </div>
        <Rise>
          <p className="eyebrow text-brass-light">The passport</p>
          <h2 className="font-display mt-3 text-[11vw] leading-[0.98] font-light md:text-[5vw] xl:text-[72px]">Collect a stamp at every place</h2>
          <p className="mt-5 max-w-md text-[18px] leading-relaxed text-white/75">Tick a place off when you visit it and its stamp is inked into your passport. A keepsake of the whole trip.</p>
          <p className="font-display mt-8 text-[64px] leading-none font-light">
            {stats.stampsEarned}
            <span className="text-white/45"> / {stats.stamps.length}</span>
          </p>
          <p className="mt-1 text-[16px] text-white/65">stamps collected</p>
          <Magnetic className="mt-8">
            <Link href={`/tour/${tour.slug}/passport`} className="group inline-flex h-16 items-center gap-3 rounded-full bg-white px-8 text-[18px] font-semibold text-night transition-colors hover:bg-paper">
              Open the passport
              <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
          </Magnetic>
        </Rise>
      </div>
    </section>
  );
}

/* ─────────────────────────────── Included ─────────────────────────────── */

function Included() {
  const { tour } = useTour();
  const lunch = tour.days.find((d) => d.meals.lunch)?.meals.lunch;
  const rows = [
    { big: "3", label: "meals a day", note: lunch ? `Lunch every day: ${lunch.toLowerCase()}` : "Breakfast, lunch and dinner" },
    { big: String(tour.nights), label: "hotel nights", note: "Names appear once booked" },
    { big: String(tour.days.reduce((n, d) => n + d.stops.length, 0)), label: "places to see", note: `Across ${tour.durationDays} days` },
  ];
  return (
    <section className="mx-auto max-w-[1500px] px-5 py-20 md:px-10 md:py-32">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow text-brand-deep">Trip info</p>
          <SplitText as="h2" text="Everything in one place" className="font-display mt-3 block text-[11vw] leading-[0.98] font-light md:text-[5vw] xl:text-[72px]" />
        </div>
        <Link href={`/tour/${tour.slug}/trip`} className="group inline-flex h-14 items-center gap-3 rounded-full border border-line-strong px-7 text-[17px] font-semibold transition-colors hover:bg-card">
          Meals, hotels and checklist
          <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden />
        </Link>
      </div>
      <dl className="mt-10 grid gap-4 md:mt-14 md:grid-cols-3">
        {rows.map((r, i) => (
          <Rise key={r.label} delay={i * 0.08} className="rounded-[28px] border border-line bg-card p-7 md:p-9">
            <dd className="font-display text-[110px] leading-[0.85] font-light md:text-[150px]">{r.big}</dd>
            <dt className="mt-4 text-[22px] font-semibold">{r.label}</dt>
            <p className="mt-1 text-[16px] text-muted">{r.note}</p>
          </Rise>
        ))}
      </dl>
    </section>
  );
}
