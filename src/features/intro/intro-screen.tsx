"use client";

import Link from "next/link";
import { AnimatePresence, MotionConfig, motion, useScroll, useTransform } from "motion/react";
import { ArrowRight, ArrowUpRight, BellRing, FileText } from "lucide-react";
import { useRef, useState } from "react";
import { Cursor } from "@/components/ui/cursor";
import { Curtain } from "@/components/ui/curtain";
import { EASE, Magnetic, Marquee, Rise, ScrollWords, SplitText } from "@/components/ui/motion";
import { Photo } from "@/components/ui/photo";
import { Stamp } from "@/components/ui/stamp";
import type { Media, StampMotif, TourSummary } from "@/domain/tour.schema";
import { Wordmark } from "@/features/shell/wordmark";
import { pad2 } from "@/lib/format";

export interface IntroSample {
  /** The day the demo opens on, shown in the phone picture. */
  firstDayTitle: string;
  /** A full touring day, used for the PDF comparison. */
  dayNumber: number;
  dayTitle: string;
  dayCover: Media;
  stops: { title: string; time?: string }[];
  stamp: { label: string; motif: StampMotif; seed: string };
  lunch: string;
  /** One picture for each of the five things a traveller gets. */
  images: Media[];
}

export function IntroScreen({ tours, featured, sample }: { tours: TourSummary[]; featured: TourSummary; sample: IntroSample }) {
  const demo = `/tour/${featured.slug}`;
  return (
    <MotionConfig reducedMotion="user">
      <Curtain />
      <Cursor />
      <header className="absolute inset-x-0 top-0 z-20">
        <div className="mx-auto flex h-20 max-w-[1500px] items-center justify-between px-5 md:px-10">
          <Wordmark />
          <Link href={demo} className="hidden h-12 items-center gap-2 rounded-full bg-ink px-6 text-[16px] font-semibold text-white transition-colors hover:bg-night-2 sm:inline-flex">
            Open the demo
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </header>

      <main>
        <Hero demo={demo} featured={featured} sample={sample} />
        <section className="mx-auto max-w-[1300px] px-5 py-20 md:px-10 md:py-40">
          <ScrollWords text="Today, a holiday arrives as a PDF. Tomorrow, it could live in every traveller's pocket: one link that shows the whole trip, and changes when the plan does." className="font-display text-[8.4vw] leading-[1.1] font-light md:text-[4.6vw] xl:text-[68px]" />
        </section>
        <Compare demo={demo} sample={sample} />
        <Gets demo={demo} sample={sample} />
        <Why />
        <EveryTour tours={tours} />
        <Closing demo={demo} featured={featured} />
      </main>

      <footer className="overflow-hidden bg-night text-white">
        <p className="mx-auto max-w-[1500px] px-5 pt-12 text-[15px] leading-relaxed text-white/60 md:px-10">
          SOTC Journey is an independent concept. It is not an official SOTC product and is not connected to SOTC. The sample trips use real places; timings, meals and hotels are examples.
        </p>
        <p aria-hidden className="font-display pointer-events-none mt-4 -mb-[0.2em] text-center text-[27vw] leading-[0.8] font-light italic text-white/[0.07] select-none">
          Journey
        </p>
      </footer>
    </MotionConfig>
  );
}

/* ─────────────────────────────── Opening ─────────────────────────────── */

function Hero({ demo, featured, sample }: { demo: string; featured: TourSummary; sample: IntroSample }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const phoneY = useTransform(scrollYProgress, [0, 1], [0, -90]);
  const phoneRotate = useTransform(scrollYProgress, [0, 1], [3, -4]);
  return (
    <section ref={ref} className="relative overflow-hidden">
      <div className="pointer-events-none absolute -top-40 right-[-15%] size-[720px] rounded-full bg-brand/[0.08] blur-[120px]" aria-hidden />
      <div className="mx-auto grid max-w-[1500px] items-center gap-14 px-5 pt-32 pb-16 md:px-10 lg:grid-cols-[1.3fr_1fr] lg:pt-40 lg:pb-28">
        <div>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} className="eyebrow text-brand-deep">
            An idea for SOTC
          </motion.p>
          <h1 aria-label="From a PDF to a travel companion." className="font-display mt-5 text-[16vw] leading-[0.9] font-light md:text-[9.2vw] xl:text-[146px]">
            <SplitText text="From a PDF" delay={0.9} className="block" />
            <SplitText text="to a travel" delay={1.05} className="block italic" />
            <SplitText text="companion." delay={1.2} className="block italic text-brand" />
          </h1>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE, delay: 1.6 }} className="mt-9 max-w-xl text-[21px] leading-relaxed text-ink-2">
            After booking, every traveller gets one link. It shows the whole holiday: the map, each day, the meals and hotels, and any change of plan.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE, delay: 1.8 }} className="mt-10">
            <Magnetic>
              <Link href={demo} className="group inline-flex h-[72px] items-center gap-3 rounded-full bg-brand px-10 text-[20px] font-semibold text-white shadow-[0_18px_40px_-14px_rgba(217,34,42,0.75)] transition-colors hover:bg-brand-deep">
                See the {featured.shortTitle} demo
                <ArrowRight className="size-6 transition-transform group-hover:translate-x-1.5" aria-hidden />
              </Link>
            </Magnetic>
            <p className="mt-5 text-[16px] text-muted">Nothing to install. No sign-in. Works on any phone.</p>
          </motion.div>
        </div>

        <motion.div style={{ y: phoneY, rotate: phoneRotate }} className="relative mx-auto w-full max-w-[400px]">
          <motion.div initial={{ opacity: 0, y: 70 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.3, ease: EASE, delay: 1.3 }} className="relative mx-auto aspect-[9/18.6] w-[78%] overflow-hidden rounded-[46px] border-[10px] border-night bg-night shadow-[0_60px_100px_-30px_rgba(14,20,32,0.65)]">
            <Photo media={featured.cover} sizes="330px" eager className="absolute inset-0 bg-night" />
            <div className="absolute inset-0 bg-gradient-to-t from-night/95 via-night/10 to-transparent" aria-hidden />
            <div className="absolute top-3 left-1/2 h-6 w-24 -translate-x-1/2 rounded-full bg-night" aria-hidden />
            <div className="absolute inset-x-5 bottom-6 text-white">
              <p className="font-display text-[50px] leading-[0.9] font-light">{featured.shortTitle}</p>
              <p className="mt-2 text-[13px] text-white/75">Day 1 of {featured.durationDays}</p>
              <p className="font-display text-[20px] leading-tight">{sample.firstDayTitle}</p>
              <span className="mt-3 flex h-10 items-center justify-center rounded-full bg-brand text-[13px] font-semibold">Open Day 1</span>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.9, ease: EASE, delay: 2.1 }} className="absolute top-[14%] -left-1 w-[64%] rounded-2xl bg-night p-3.5 text-white shadow-float sm:-left-8">
            <div className="flex items-center gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white/12">
                <BellRing className="size-[18px] text-brass-light" aria-hidden />
              </span>
              <p className="text-[13px] leading-snug">
                <span className="block font-semibold">Lunch today</span>
                <span className="text-white/70">{sample.lunch}</span>
              </p>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, scale: 2.2, rotate: -30 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 260, damping: 15, delay: 2.5 }} className="absolute top-[46%] -right-2 rounded-full bg-paper p-1.5 shadow-lift sm:-right-6">
            <Stamp seed={sample.stamp.seed} label={sample.stamp.label} caption="Day 01" motif={sample.stamp.motif} size={112} />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

/* ─────────────────────────── Before and after ─────────────────────────── */

function Compare({ demo, sample }: { demo: string; sample: IntroSample }) {
  return (
    <section className="mx-auto max-w-[1500px] px-5 pb-20 md:px-10 md:pb-32">
      <SplitText as="h2" text="The same day, two ways" className="font-display block text-[11vw] leading-[0.98] font-light md:text-[6vw] xl:text-[92px]" />
      <div className="mt-10 grid gap-5 md:mt-14 lg:grid-cols-2">
        <Rise className="rounded-[32px] border border-line bg-paper-2/70 p-7 md:p-10">
          <p className="flex items-center gap-2.5 text-[17px] font-semibold text-muted">
            <FileText className="size-5" aria-hidden />
            Today: a paragraph in a PDF
          </p>
          <div className="mt-6 -rotate-1 rounded-lg border border-line bg-white p-7 font-mono text-[15px] leading-relaxed text-ink-2 shadow-card md:p-9">
            <p className="font-semibold text-ink">DAY {pad2(sample.dayNumber)}</p>
            <p className="mt-2">After breakfast, check out and proceed for sightseeing. Visit {sample.stops.slice(0, 2).map((s) => s.title).join(" and ")}. Later drive towards the mountains. On arrival, check in to the hotel. Overnight stay. (B, L, D)</p>
          </div>
          <p className="mt-7 text-[18px] leading-relaxed text-muted">No map. No pictures. No way to know what changed.</p>
        </Rise>

        <Rise delay={0.1} className="relative overflow-hidden rounded-[32px] bg-night text-white">
          <Photo media={sample.dayCover} sizes="(min-width: 1024px) 720px, 100vw" className="absolute inset-0 bg-night" />
          <div className="absolute inset-0 bg-gradient-to-t from-night via-night/60 to-night/10" aria-hidden />
          <div className="relative flex h-full min-h-[560px] flex-col justify-end p-7 md:p-10">
            <p className="text-[17px] font-semibold text-white/85">With Journey: a day you can step into</p>
            <p className="font-display mt-3 text-[54px] leading-[0.98] font-light md:text-[68px]">{sample.dayTitle}</p>
            <ol className="mt-6 space-y-2.5">
              {sample.stops.map((s, i) => (
                <motion.li key={s.title} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease: EASE, delay: 0.2 + i * 0.1 }} className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/[0.09] px-4 py-3.5 backdrop-blur-md">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white text-[15px] font-semibold text-night">{i + 1}</span>
                  <span className="min-w-0 flex-1 truncate text-[18px] font-medium">{s.title}</span>
                  {s.time && <span className="shrink-0 text-[15px] text-white/65">{s.time}</span>}
                </motion.li>
              ))}
            </ol>
            <Link href={`${demo}/day/${sample.dayNumber}`} className="group mt-7 inline-flex h-14 w-fit items-center gap-2.5 rounded-full bg-white px-7 text-[17px] font-semibold text-night transition-colors hover:bg-paper">
              Open this day
              <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
          </div>
        </Rise>
      </div>
    </section>
  );
}

/* ─────────────────────── What the traveller gets ─────────────────────── */

function Gets({ demo, sample }: { demo: string; sample: IntroSample }) {
  const [active, setActive] = useState(0);
  const rows = [
    { title: "The whole trip on a map", note: "Every place, pinned where it really is.", href: `${demo}/map` },
    { title: "Each day, clearly explained", note: "Where you go, when you meet, what to remember.", href: `${demo}/day/${sample.dayNumber}` },
    { title: "A passport of stamps", note: "A keepsake that fills up along the way.", href: `${demo}/passport` },
    { title: "Meals, hotels and checklist", note: "Everything practical, in one place.", href: `${demo}/trip` },
    { title: "Answers and updates", note: "Ask a question. See changes at once.", href: demo },
  ];
  return (
    <section className="bg-night text-white">
      <div className="mx-auto max-w-[1500px] px-5 py-20 md:px-10 md:py-36">
        <p className="eyebrow text-brass-light">What the traveller gets</p>
        <SplitText as="h2" text="Five things, one link" className="font-display mt-4 block text-[11vw] leading-[0.98] font-light md:text-[6vw] xl:text-[92px]" />
        <div className="mt-12 grid gap-10 md:mt-20 lg:grid-cols-[1.25fr_1fr] lg:gap-20">
          <ol className="border-t border-white/20">
            {rows.map((row, i) => (
              <li key={row.title} className="border-b border-white/20">
                <Link href={row.href} onPointerEnter={() => setActive(i)} onFocus={() => setActive(i)} data-cursor="Open" className="group flex items-center gap-5 py-7 md:gap-9 md:py-10">
                  <span className="font-display w-10 shrink-0 text-[26px] font-light text-white/45 md:w-16 md:text-[36px]">{pad2(i + 1)}</span>
                  <span className="min-w-0 flex-1">
                    <span className={`font-display block text-[8vw] leading-[1.02] font-light transition-colors duration-300 md:text-[3.6vw] xl:text-[54px] ${active === i ? "text-white" : "text-white/55"}`}>{row.title}</span>
                    <span className="mt-2 block text-[17px] text-white/60">{row.note}</span>
                  </span>
                  <ArrowUpRight className="size-7 shrink-0 text-white/50 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-white" aria-hidden />
                </Link>
              </li>
            ))}
          </ol>
          <div className="relative hidden lg:block">
            <div className="sticky top-28 aspect-[4/5] overflow-hidden rounded-[32px] bg-night-2">
              <AnimatePresence initial={false}>
                <motion.div key={active} className="absolute inset-0" initial={{ clipPath: "inset(100% 0% 0% 0%)" }} animate={{ clipPath: "inset(0% 0% 0% 0%)" }} exit={{ opacity: 0.6 }} transition={{ duration: 0.9, ease: EASE }}>
                  <Photo media={sample.images[active % sample.images.length]} sizes="560px" className="absolute inset-0 bg-night-2" />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────── Why ─────────────────────────────── */

function Why() {
  const points = [
    { title: "Travellers always know what is next", note: "Meeting time, the day's places and meals are one tap away. No digging through messages." },
    { title: "Fewer repeated questions", note: "The answers tour managers give every morning are already on every phone." },
    { title: "One platform for every tour", note: "Georgia, Japan or Kerala: a new tour is new content, not a new website." },
  ];
  return (
    <section className="mx-auto max-w-[1500px] px-5 py-20 md:px-10 md:py-36">
      <p className="eyebrow text-brand-deep">Why it matters for SOTC</p>
      <SplitText as="h2" text="The booking is done. The experience should not stop there." className="font-display mt-4 block max-w-5xl text-[10vw] leading-[1] font-light md:text-[5.4vw] xl:text-[84px]" />
      <ol className="mt-12 grid gap-5 md:mt-20 md:grid-cols-3">
        {points.map((p, i) => (
          <Rise key={p.title} delay={i * 0.1} className="rounded-[32px] border border-line bg-card p-8 md:p-10">
            <span className="font-display text-outline text-[120px] leading-[0.8] font-light text-brand md:text-[160px]">{i + 1}</span>
            <h3 className="font-display mt-8 text-[34px] leading-[1.05] font-light md:text-[40px]">{p.title}</h3>
            <p className="mt-4 text-[18px] leading-relaxed text-muted">{p.note}</p>
          </Rise>
        ))}
      </ol>
    </section>
  );
}

function EveryTour({ tours }: { tours: TourSummary[] }) {
  return (
    <section className="pb-20 md:pb-36">
      <Marquee items={["Georgia", "Japan", "Switzerland", "Europe", "Australia", "Kerala"]} className="font-display text-outline text-[18vw] leading-none font-light text-ink/70 md:text-[11vw]" />
      <div className="mx-auto mt-12 max-w-[1500px] px-5 md:mt-20 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <SplitText as="h2" text="Works for every tour" className="font-display block text-[11vw] leading-[0.98] font-light md:text-[6vw] xl:text-[92px]" />
          <p className="max-w-sm text-[18px] leading-relaxed text-muted">These two sample trips run on exactly the same app. Only the content is different.</p>
        </div>
        <div className="mt-10 grid gap-5 md:mt-14 md:grid-cols-2">
          {tours.map((t, i) => (
            <Rise key={t.slug} delay={i * 0.1}>
              <Link href={`/tour/${t.slug}`} data-cursor="Open" className="group relative flex min-h-[440px] items-end overflow-hidden rounded-[32px] bg-night text-white md:min-h-[560px]">
                <Photo media={t.cover} sizes="(min-width: 768px) 720px, 100vw" className="absolute inset-0 bg-night" imgClassName="transition-transform duration-[1600ms] ease-out group-hover:scale-[1.05]" />
                <div className="absolute inset-0 bg-gradient-to-t from-night/90 via-night/20 to-transparent" aria-hidden />
                <div className="relative flex w-full items-end justify-between gap-5 p-7 md:p-10">
                  <div>
                    <p className="text-[17px] text-white/80">
                      {t.durationDays} days · {t.stopCount} places
                    </p>
                    <p className="font-display mt-2 text-[64px] leading-[0.92] font-light md:text-[96px]">{t.shortTitle}</p>
                  </div>
                  <span className="grid size-16 shrink-0 place-items-center rounded-full bg-white text-night transition-transform group-hover:translate-x-1.5 md:size-20">
                    <ArrowRight className="size-7" aria-hidden />
                  </span>
                </div>
              </Link>
            </Rise>
          ))}
        </div>
      </div>
    </section>
  );
}

function Closing({ demo, featured }: { demo: string; featured: TourSummary }) {
  return (
    <section className="mx-auto max-w-[1500px] px-5 pb-20 md:px-10 md:pb-32">
      <div className="relative overflow-hidden rounded-[36px] bg-night text-white">
        <Photo media={featured.cover} sizes="100vw" className="absolute inset-0 bg-night" />
        <div className="absolute inset-0 bg-night/60" aria-hidden />
        <div className="relative flex flex-col items-center px-6 py-24 text-center md:py-40">
          <SplitText as="h2" text="See it as a traveller would" className="font-display block max-w-4xl text-[13vw] leading-[0.95] font-light md:text-[7.4vw] xl:text-[120px]" />
          <Magnetic className="mt-12">
            <Link href={demo} className="group inline-flex h-[72px] items-center gap-3 rounded-full bg-brand px-10 text-[20px] font-semibold text-white transition-colors hover:bg-brand-deep">
              Open the {featured.shortTitle} demo
              <ArrowRight className="size-6 transition-transform group-hover:translate-x-1.5" aria-hidden />
            </Link>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}
