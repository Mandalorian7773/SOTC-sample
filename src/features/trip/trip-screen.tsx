"use client";

import { motion } from "motion/react";
import { BedDouble, Bus, Check, Clock, Coins, Languages, Phone, Plane, Plug, Thermometer, Users } from "lucide-react";
import { EASE, Rise, SplitText } from "@/components/ui/motion";
import type { Tour } from "@/domain/tour.schema";
import { useTour, useTourUi } from "@/features/shell/tour-context";
import { cn } from "@/lib/cn";
import { pad2 } from "@/lib/format";

const FACT_ICON: Record<Tour["facts"][number]["icon"], typeof Clock> = { clock: Clock, coins: Coins, plug: Plug, languages: Languages, phone: Phone, thermometer: Thermometer };

export function TripScreen() {
  return (
    <>
      <header className="mx-auto max-w-[1500px] px-5 pt-[calc(var(--nav-h)+48px)] pb-6 md:px-10 md:pt-[calc(var(--nav-h)+90px)] md:pb-12">
        <p className="eyebrow text-brand-deep">Trip info</p>
        <h1 className="mt-3">
          <SplitText text="Everything in one place" delay={0.1} className="font-display block text-[14vw] leading-[0.92] font-light md:text-[9vw] xl:text-[150px]" />
        </h1>
      </header>
      <div className="mx-auto max-w-[1500px] space-y-20 px-5 py-12 md:space-y-32 md:px-10 md:py-20">
        <Meals />
        <Hotels />
        <Bookings />
        <Checklist />
        <GoodToKnow />
        <Help />
      </div>
    </>
  );
}

function Block({ id, number, title, note, children }: { id: string; number: string; title: string; note?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="grid scroll-mt-28 gap-7 border-t border-line-strong pt-8 md:grid-cols-[1fr_1.7fr] md:gap-16 md:pt-12">
      <div>
        <p className="font-display text-[22px] font-light text-muted">{number}</p>
        <SplitText as="h2" text={title} className="font-display mt-2 block text-[11vw] leading-[0.98] font-light md:text-[4.6vw] xl:text-[68px]" />
        {note && <p className="mt-4 max-w-sm text-[18px] leading-relaxed text-muted">{note}</p>}
      </div>
      <Rise>{children}</Rise>
    </section>
  );
}

function Meals() {
  const { tour } = useTour();
  const lunch = tour.days.find((d) => d.meals.lunch)?.meals.lunch;
  const dot = (note: string | null) =>
    note ? (
      <span className="mx-auto grid size-9 place-items-center rounded-full bg-pine text-white">
        <Check className="size-5" strokeWidth={3} aria-label="Included" />
      </span>
    ) : (
      <span className="mx-auto block h-0.5 w-4 rounded bg-line-strong" aria-label="Not on this day" />
    );
  return (
    <Block id="meals" number="01" title="Meals" note={lunch ? `Lunch is included every day: ${lunch.toLowerCase()}. Vegetarian and Jain meals on request.` : "Meals included on your trip."}>
      <div className="overflow-hidden rounded-[28px] border border-line bg-card">
        <table className="w-full text-[17px]">
          <caption className="sr-only">Meals included on each day</caption>
          <thead>
            <tr className="border-b border-line text-[14px] font-semibold text-muted">
              <th scope="col" className="px-5 py-4 text-left md:px-7">
                Day
              </th>
              <th scope="col" className="w-[74px] py-4 md:w-28">
                Breakfast
              </th>
              <th scope="col" className="w-[74px] py-4 md:w-28">
                Lunch
              </th>
              <th scope="col" className="w-[74px] py-4 pr-2 md:w-28">
                Dinner
              </th>
            </tr>
          </thead>
          <tbody>
            {tour.days.map((d) => (
              <tr key={d.dayNumber} className="border-t border-line first:border-0">
                <th scope="row" className="px-5 py-4 text-left font-medium md:px-7">
                  <span className="block text-[14px] font-normal text-muted">Day {pad2(d.dayNumber)}</span>
                  <span className="block leading-snug">{d.title}</span>
                </th>
                <td className="py-4">{dot(d.meals.breakfast)}</td>
                <td className="py-4">{dot(d.meals.lunch)}</td>
                <td className="py-4 pr-2">{dot(d.meals.dinner)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Block>
  );
}

function Hotels() {
  const { tour } = useTour();
  const nights = tour.days.filter((d) => d.stay);
  return (
    <Block id="hotels" number="02" title="Hotels" note="The hotel name and address appear here as soon as your booking is confirmed.">
      <ol className="overflow-hidden rounded-[28px] border border-line bg-card">
        {nights.map((d, i) => (
          <li key={d.dayNumber} className="flex items-center gap-5 border-t border-line p-5 first:border-0 md:px-7">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-paper-2">
              <BedDouble className="size-6" aria-hidden />
            </span>
            <p className="text-[19px] font-medium">
              Night {i + 1} <span className="text-muted">· {d.stay}</span>
            </p>
          </li>
        ))}
      </ol>
    </Block>
  );
}

function Bookings() {
  const rows = [
    { icon: Plane, title: "Flights", note: "Your tickets and timings" },
    { icon: Bus, title: "Airport transfers", note: "Pick-up time and place" },
    { icon: Users, title: "Tour manager", note: "Name and phone number" },
  ];
  return (
    <Block id="bookings" number="03" title="Bookings" note="In the real product these fill in by themselves from the booking. Nothing is made up in this demo.">
      <ul className="grid gap-4 sm:grid-cols-3">
        {rows.map((r) => (
          <li key={r.title} className="rounded-[28px] border border-dashed border-line-strong p-6">
            <r.icon className="size-7 text-muted" aria-hidden />
            <p className="mt-5 text-[20px] font-semibold">{r.title}</p>
            <p className="mt-1 text-[16px] text-muted">{r.note}</p>
            <p className="mt-4 inline-block rounded-full bg-paper-2 px-3.5 py-1.5 text-[14px] font-medium text-ink-2">Shown once confirmed</p>
          </li>
        ))}
      </ul>
    </Block>
  );
}

function Checklist() {
  const { tour, progress, toggleChecklist } = useTour();
  const done = tour.checklist.filter((i) => progress.checklist[i.id]).length;
  const ratio = done / tour.checklist.length;
  return (
    <Block id="checklist" number="04" title="Before you go" note="Tick things off as you pack. Your ticks are saved on this device.">
      <div className="rounded-[28px] border border-line bg-card p-5 md:p-7">
        <div className="flex items-center gap-4">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-paper-3">
            <motion.div className={cn("h-full rounded-full", ratio === 1 ? "bg-pine" : "bg-brand")} animate={{ width: `${ratio * 100}%` }} transition={{ duration: 0.6, ease: EASE }} />
          </div>
          <p className="text-[16px] font-semibold">
            {done} of {tour.checklist.length}
          </p>
        </div>
        <ul className="mt-3">
          {tour.checklist.map((item) => {
            const checked = Boolean(progress.checklist[item.id]);
            return (
              <li key={item.id} className="border-t border-line first:border-0">
                <label className="flex min-h-16 cursor-pointer items-center gap-4 py-3">
                  <input type="checkbox" className="peer sr-only" checked={checked} onChange={() => toggleChecklist(item.id)} />
                  <span className={cn("grid size-8 shrink-0 place-items-center rounded-full border-2 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-brand peer-focus-visible:ring-offset-2", checked ? "border-pine bg-pine text-white" : "border-line-strong")}>
                    <motion.span initial={false} animate={{ scale: checked ? 1 : 0 }} transition={{ type: "spring", stiffness: 520, damping: 24 }}>
                      <Check className="size-5" strokeWidth={3.5} aria-hidden />
                    </motion.span>
                  </span>
                  <span className={cn("text-[19px] transition-colors", checked && "text-muted line-through decoration-1")}>{item.label}</span>
                </label>
              </li>
            );
          })}
        </ul>
      </div>
    </Block>
  );
}

function GoodToKnow() {
  const { tour } = useTour();
  return (
    <Block id="know" number="05" title="Good to know" note={`A few useful facts and words for ${tour.country}.`}>
      <ul className="grid gap-4 sm:grid-cols-2">
        {tour.facts.map((f) => {
          const Icon = FACT_ICON[f.icon];
          return (
            <li key={f.id} className="flex gap-4 rounded-[28px] border border-line bg-card p-6">
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-paper-2">
                <Icon className="size-6" aria-hidden />
              </span>
              <div>
                <p className="text-[15px] text-muted">{f.label}</p>
                <p className="mt-0.5 text-[20px] leading-snug font-semibold">{f.value}</p>
              </div>
            </li>
          );
        })}
      </ul>
      {tour.phrases.length > 0 && (
        <ul className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {tour.phrases.map((p) => (
            <li key={p.phrase} className="rounded-[28px] bg-ink p-6 text-white">
              <p className="text-[15px] text-white/65">{p.meaning}</p>
              <p className="font-display mt-6 text-[30px] leading-none font-light">{p.phrase}</p>
              {p.local && (
                <p className="mt-2 text-[17px] text-white/75" lang={tour.localLanguage}>
                  {p.local}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </Block>
  );
}

function Help() {
  const { tour } = useTour();
  const { openPanel } = useTourUi();
  return (
    <Block id="help" number="06" title="Help" note="In an emergency, call the local emergency number first, then your tour manager.">
      <ul className="overflow-hidden rounded-[28px] border border-line bg-card">
        {tour.contacts.map((c) => (
          <li key={c.id} className="flex flex-wrap items-center gap-4 border-t border-line p-5 first:border-0 md:px-7">
            <span className={cn("grid size-12 shrink-0 place-items-center rounded-full", c.phone ? "bg-brand text-white" : "bg-paper-2")}>
              <Phone className="size-6" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[19px] font-semibold">{c.label}</p>
              <p className="text-[16px] text-muted">{c.note}</p>
            </div>
            {c.phone && (
              <a href={`tel:${c.phone}`} className="inline-flex h-14 items-center rounded-full bg-ink px-7 text-[22px] font-semibold text-white hover:bg-night-2" aria-label={`Call ${c.label} on ${c.phone}`}>
                {c.phone}
              </a>
            )}
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => openPanel("assistant")} className="mt-4 inline-flex h-14 items-center rounded-full border border-line-strong px-7 text-[17px] font-semibold transition-colors hover:bg-card">
        Ask a question about the trip
      </button>
    </Block>
  );
}
