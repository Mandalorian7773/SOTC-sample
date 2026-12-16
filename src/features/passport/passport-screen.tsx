"use client";

/* eslint-disable @next/next/no-img-element -- memory photos are local data URLs */
import Link from "next/link";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { Check, Compass, NotebookPen } from "lucide-react";
import { EASE, Rise, SplitText } from "@/components/ui/motion";
import { Stamp } from "@/components/ui/stamp";
import { findStop } from "@/features/gamification/engine";
import { dayColor, useTour, useTourUi } from "@/features/shell/tour-context";
import { cn } from "@/lib/cn";
import { pad2 } from "@/lib/format";

export function PassportScreen() {
  return (
    <>
      <PassportHeader />
      <div className="mx-auto max-w-[1500px] space-y-20 px-5 py-16 md:space-y-32 md:px-10 md:py-28">
        <Stamps />
        <ThingsToTry />
        <Notes />
      </div>
    </>
  );
}

function Booklet() {
  const { tour } = useTour();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-16, 16]), { stiffness: 180, damping: 18 });
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [12, -12]), { stiffness: 180, damping: 18 });
  return (
    <div
      className="[perspective:1200px]"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - r.left) / r.width - 0.5);
        y.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      <motion.div
        style={{ rotateX, rotateY }}
        initial={{ opacity: 0, y: 60, rotate: -10 }}
        animate={{ opacity: 1, y: 0, rotate: -4 }}
        transition={{ duration: 1.2, ease: EASE, delay: 0.2 }}
        className="grain relative mx-auto flex aspect-[5/7] w-[230px] flex-col items-center justify-between rounded-[16px] rounded-l-[6px] border border-brass/40 bg-[#5d1418] p-7 text-brass-light shadow-[0_40px_80px_-20px_rgba(0,0,0,0.75)] md:w-[320px] md:p-9"
        aria-hidden
      >
        <span className="absolute inset-y-0 left-0 w-3.5 rounded-l-[6px] bg-black/25" />
        <p className="text-[13px] font-semibold tracking-[0.3em]">{tour.country.toUpperCase()}</p>
        <div className="grid size-28 place-items-center rounded-full border border-brass/60 md:size-36">
          <div className="grid size-[88px] place-items-center rounded-full border border-brass/40 md:size-28">
            <Compass className="size-10 md:size-12" strokeWidth={1.1} />
          </div>
        </div>
        <div className="text-center">
          <p className="font-display text-[28px] leading-none italic md:text-[36px]">Journey</p>
          <p className="mt-2 text-[12px] font-semibold tracking-[0.34em]">PASSPORT</p>
        </div>
      </motion.div>
    </div>
  );
}

function PassportHeader() {
  const { stats } = useTour();
  const ratio = stats.stamps.length ? stats.stampsEarned / stats.stamps.length : 0;
  return (
    <header className="relative overflow-hidden bg-night pt-[calc(var(--nav-h)+40px)] pb-16 text-white md:pb-24">
      <div className="pointer-events-none absolute -top-40 right-[-10%] size-[620px] rounded-full bg-brand/25 blur-[130px]" aria-hidden />
      <div className="relative mx-auto grid max-w-[1500px] items-center gap-12 px-5 md:grid-cols-[auto_1fr] md:gap-24 md:px-10">
        <Booklet />
        <div>
          <p className="eyebrow text-brass-light">Your passport</p>
          <h1 className="mt-3">
            <SplitText text="A stamp for every place" delay={0.2} className="font-display block text-[13vw] leading-[0.95] font-light md:text-[6.4vw] xl:text-[104px]" />
          </h1>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE, delay: 0.7 }} className="mt-9 max-w-xl">
            <p className="font-display text-[84px] leading-[0.85] font-light md:text-[120px]">
              {stats.stampsEarned}
              <span className="text-white/40"> / {stats.stamps.length}</span>
            </p>
            <p className="mt-3 text-[19px] text-white/75">stamps collected</p>
            <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/15">
              <motion.div className="h-full rounded-full bg-gradient-to-r from-brass to-brass-light" initial={{ width: 0 }} animate={{ width: `${ratio * 100}%` }} transition={{ duration: 1.4, ease: EASE, delay: 0.9 }} />
            </div>
          </motion.div>
        </div>
      </div>
    </header>
  );
}

function Heading({ eyebrow, title, note }: { eyebrow: string; title: string; note: string }) {
  return (
    <div className="mb-9 flex flex-wrap items-end justify-between gap-5 md:mb-14">
      <div>
        <p className="eyebrow text-brand-deep">{eyebrow}</p>
        <SplitText as="h2" text={title} className="font-display mt-3 block text-[11vw] leading-[0.98] font-light md:text-[5vw] xl:text-[76px]" />
      </div>
      <p className="max-w-sm text-[18px] leading-relaxed text-muted">{note}</p>
    </div>
  );
}

function Stamps() {
  const { tour, stats } = useTour();
  const { openStop } = useTourUi();
  return (
    <section aria-label="Stamps">
      <Heading eyebrow="Stamps" title="Your collection" note="Tick a place off when you visit it. Its stamp is inked here for good." />
      <div className="grid gap-4 md:grid-cols-2">
        {tour.days.map((day, di) => {
          const stamps = stats.stamps.filter((s) => s.day.dayNumber === day.dayNumber);
          if (stamps.length === 0) return null;
          return (
            <Rise key={day.dayNumber} delay={(di % 2) * 0.08} className="grain overflow-hidden rounded-[28px] border border-line bg-card">
              <p className="flex items-center gap-3 border-b border-dashed border-line-strong px-6 py-4 text-[16px] font-semibold">
                <span className="size-2.5 rounded-full" style={{ background: dayColor(day.dayNumber) }} aria-hidden />
                Day {day.dayNumber}
                <span className="font-normal text-muted">{day.title}</span>
              </p>
              <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-4 p-6">
                {stamps.map((s, i) => (
                  <motion.button
                    key={s.stop.id}
                    type="button"
                    onClick={() => openStop(s.stop.id)}
                    initial={{ opacity: 0, scale: s.earned ? 1.6 : 0.9, rotate: s.earned ? -16 : 0 }}
                    whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
                    viewport={{ once: true, margin: "-8% 0px" }}
                    transition={{ type: "spring", stiffness: 280, damping: 16, delay: 0.08 * i }}
                    whileHover={{ scale: 1.08, rotate: s.earned ? 3 : 0 }}
                    whileTap={{ scale: 0.95 }}
                    className="rounded-full"
                    aria-label={`${s.stop.title}: ${s.earned ? "stamp collected" : "not collected yet"}. Open`}
                  >
                    <Stamp seed={s.stop.id} label={s.stop.stamp!.label} caption={`Day ${pad2(day.dayNumber)} · ${tour.country}`} motif={s.stop.stamp!.motif} earned={s.earned} size={132} />
                  </motion.button>
                ))}
              </div>
            </Rise>
          );
        })}
      </div>
    </section>
  );
}

function ThingsToTry() {
  const { tour, progress, toggleTried } = useTour();
  if (tour.thingsToTry.length === 0) return null;
  return (
    <section aria-label="Things to try">
      <Heading eyebrow="Things to try" title="Small adventures" note="A few ideas to make the trip your own. Tick them off as you go." />
      <ul className="border-t border-line-strong">
        {tour.thingsToTry.map((item, i) => {
          const done = Boolean(progress.tried[item.id]);
          return (
            <Rise key={item.id} delay={i * 0.05}>
              <li className="border-b border-line-strong">
                <label className="group flex cursor-pointer items-center gap-5 py-6 md:gap-8 md:py-8">
                  <input type="checkbox" className="peer sr-only" checked={done} onChange={() => toggleTried(item.id)} />
                  <span className="font-display w-10 shrink-0 text-[28px] font-light text-muted md:w-16 md:text-[40px]">{pad2(i + 1)}</span>
                  <span className="min-w-0 flex-1">
                    <span className={cn("font-display block text-[26px] leading-tight font-light transition-colors md:text-[40px]", done && "text-muted line-through decoration-1")}>{item.title}</span>
                    <span className="mt-1 block text-[17px] leading-snug text-muted">{item.description}</span>
                  </span>
                  <span className={cn("grid size-12 shrink-0 place-items-center rounded-full border-2 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-brand peer-focus-visible:ring-offset-2 md:size-14", done ? "border-pine bg-pine text-white" : "border-line-strong group-hover:border-ink")}>
                    <motion.span initial={false} animate={{ scale: done ? 1 : 0 }} transition={{ type: "spring", stiffness: 500, damping: 22 }}>
                      <Check className="size-6" strokeWidth={3} aria-hidden />
                    </motion.span>
                  </span>
                </label>
              </li>
            </Rise>
          );
        })}
      </ul>
    </section>
  );
}

function Notes() {
  const { tour, progress } = useTour();
  const { openStop } = useTourUi();
  const items = Object.keys(progress.memories)
    .map((id) => findStop(tour, id))
    .filter((x): x is NonNullable<typeof x> => x !== null)
    .sort((a, b) => a.day.dayNumber - b.day.dayNumber || a.index - b.index);

  return (
    <section aria-label="Your notes">
      <Heading eyebrow="Your notes" title="Memories" note="Notes and photos you add to a place appear here. They stay on this device." />
      {items.length === 0 ? (
        <Rise className="rounded-[28px] border border-dashed border-line-strong p-10 text-center md:p-16">
          <NotebookPen className="mx-auto size-9 text-muted" aria-hidden />
          <p className="font-display mt-4 text-[34px] font-light">Nothing here yet</p>
          <p className="mx-auto mt-2 max-w-md text-[18px] text-muted">Open any place and write a line or add a photo. It will appear here.</p>
          <Link href={`/tour/${tour.slug}/day/${progress.preview.dayNumber}`} className="mt-6 inline-flex h-14 items-center rounded-full bg-ink px-7 text-[17px] font-semibold text-white hover:bg-night-2">
            See today&rsquo;s places
          </Link>
        </Rise>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map(({ stop, day }, i) => {
            const memory = progress.memories[stop.id];
            return (
              <Rise key={stop.id} delay={(i % 3) * 0.06}>
                <button type="button" onClick={() => openStop(stop.id)} data-cursor="Open" className="block h-full w-full overflow-hidden rounded-[28px] border border-line bg-card text-left">
                  {memory.photo && <img src={memory.photo} alt={`Your photo of ${stop.title}`} className="aspect-[4/3] w-full object-cover" />}
                  <div className="p-6">
                    <p className="text-[14px] font-semibold text-muted">Day {day.dayNumber}</p>
                    <h3 className="font-display mt-1 text-[28px] leading-tight font-light">{stop.title}</h3>
                    {memory.note && <p className="mt-3 border-l-2 border-brass pl-4 text-[17px] leading-relaxed text-ink-2 italic">“{memory.note}”</p>}
                  </div>
                </button>
              </Rise>
            );
          })}
        </div>
      )}
    </section>
  );
}
