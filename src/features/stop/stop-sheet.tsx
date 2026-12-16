"use client";

/* eslint-disable @next/next/no-img-element -- memory photos are local data URLs */
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Camera, Check, ExternalLink, MapPin, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { Photo } from "@/components/ui/photo";
import { Sheet } from "@/components/ui/sheet";
import { Stamp } from "@/components/ui/stamp";
import type { Stop, TourDay } from "@/domain/tour.schema";
import { allStops, findStop } from "@/features/gamification/engine";
import { useTour, useTourUi } from "@/features/shell/tour-context";
import { cn } from "@/lib/cn";
import { formatClock, formatDuration, pad2, periodLabel } from "@/lib/format";
import { googleMapsUrl } from "@/lib/geo";
import { fileToThumbnail } from "@/lib/image-resize";

export function StopSheet() {
  const { tour } = useTour();
  const { activeStopId, closeStop } = useTourUi();
  const found = activeStopId ? findStop(tour, activeStopId) : null;
  return (
    <Sheet open={Boolean(found)} onClose={closeStop} title={found?.stop.title ?? "Place"} size="detail" bare>
      {found && <StopDetail key={found.stop.id} stop={found.stop} day={found.day} />}
    </Sheet>
  );
}

function Gallery({ stop }: { stop: Stop }) {
  const [active, setActive] = useState(0);
  return (
    <div className="relative">
      <div className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto" onScroll={(e) => setActive(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        {stop.images.map((image, i) => (
          <Photo key={image.id} media={image} sizes="(min-width: 768px) 560px, 100vw" className="aspect-[4/3] w-full shrink-0 snap-center" eager={i === 0} credit />
        ))}
      </div>
      {stop.images.length > 1 && (
        <div className="pointer-events-none absolute inset-x-0 bottom-10 flex justify-center gap-1.5">
          {stop.images.map((image, i) => (
            <span key={image.id} className={cn("h-1.5 rounded-full bg-white transition-all duration-300", i === active ? "w-6 opacity-100" : "w-1.5 opacity-60")} />
          ))}
        </div>
      )}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-night/50 to-transparent" />
    </div>
  );
}

function StopDetail({ stop, day }: { stop: Stop; day: TourDay }) {
  const { tour, progress, toggleVisited } = useTour();
  const { openStop, closeStop } = useTourUi();
  const visited = Boolean(progress.visited[stop.id]);
  const order = allStops(tour);
  const pos = order.findIndex((s) => s.id === stop.id);
  const prev = order[pos - 1];
  const next = order[pos + 1];
  const when = [`Day ${day.dayNumber}`, periodLabel[stop.period], stop.time && `around ${formatClock(stop.time)}`, stop.minutes && `about ${formatDuration(stop.minutes)}`].filter(Boolean).join(" · ");

  return (
    <article className="pb-10">
      <Gallery stop={stop} />

      <header className="px-6 pt-6 md:px-8">
        <p className="text-[15px] font-medium text-muted">{when}</p>
        <h2 className="font-display mt-2 text-[40px] leading-[1.02] font-light md:text-[48px]">{stop.title}</h2>
        {stop.localName && (
          <p className="mt-1 text-[17px] text-muted" lang={tour.localLanguage}>
            {stop.localName}
          </p>
        )}
        <p className="mt-4 text-[18px] leading-relaxed text-ink-2">{stop.about}</p>
      </header>

      <section className="mt-8 px-6 md:px-8">
        <h3 className="eyebrow text-brand-deep">What you will see</h3>
        <ul className="mt-3 space-y-2.5">
          {stop.highlights.map((line) => (
            <li key={line} className="flex gap-3 text-[17px] leading-snug">
              <span className="mt-[9px] size-2 shrink-0 rounded-full bg-brand" aria-hidden />
              {line}
            </li>
          ))}
        </ul>
      </section>

      {stop.tips.length > 0 && (
        <section className="mx-6 mt-7 rounded-3xl bg-paper-2/80 p-5 md:mx-8">
          <h3 className="eyebrow text-muted">Good to know</h3>
          <ul className="mt-2.5 space-y-2">
            {stop.tips.map((tip) => (
              <li key={tip} className="text-[16.5px] leading-snug text-ink-2">
                {tip}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mx-6 mt-7 md:mx-8">
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={() => toggleVisited(stop.id)}
          aria-pressed={visited}
          className={cn("flex min-h-[88px] w-full items-center gap-4 rounded-3xl p-4 text-left transition-colors", visited ? "bg-pine-tint text-pine ring-1 ring-pine/25" : "bg-ink text-white hover:bg-night-2")}
        >
          {stop.stamp ? (
            <motion.span key={String(visited)} initial={visited ? { scale: 1.8, rotate: -18, opacity: 0 } : false} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 360, damping: 16 }} className="rounded-full bg-paper p-1">
              <Stamp seed={stop.id} label={stop.stamp.label} caption={`Day ${pad2(day.dayNumber)} · ${tour.country}`} motif={stop.stamp.motif} earned={visited} size={64} />
            </motion.span>
          ) : (
            <span className={cn("grid size-12 place-items-center rounded-full border-2", visited ? "border-pine bg-pine text-white" : "border-white/50")}>{visited && <Check className="size-6" strokeWidth={3} aria-hidden />}</span>
          )}
          <span>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={visited ? "y" : "n"} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }} className="block text-[19px] font-semibold">
                {visited ? "Visited" : "I've been here"}
              </motion.span>
            </AnimatePresence>
            {stop.stamp && <span className={cn("block text-[15px]", visited ? "text-pine/80" : "text-white/70")}>{visited ? "The stamp is in your passport" : "Tap to collect the stamp"}</span>}
          </span>
        </motion.button>
      </section>

      {stop.location && (
        <section className="mt-4 flex flex-wrap gap-3 px-6 md:px-8">
          <a href={googleMapsUrl(stop.location.coordinates)} target="_blank" rel="noreferrer" className="inline-flex h-14 flex-1 items-center justify-center gap-2 rounded-full border border-line-strong px-5 text-[16.5px] font-semibold transition hover:bg-paper-2">
            <ExternalLink className="size-5" aria-hidden />
            Google Maps
          </a>
          <Link href={`/tour/${tour.slug}/map?day=${day.dayNumber}&stop=${stop.id}`} onClick={closeStop} className="inline-flex h-14 flex-1 items-center justify-center gap-2 rounded-full border border-line-strong px-5 text-[16.5px] font-semibold transition hover:bg-paper-2">
            <MapPin className="size-5" aria-hidden />
            Trip map
          </Link>
        </section>
      )}

      <MemoryEditor stop={stop} />

      <nav className="mt-7 flex gap-3 px-6 md:px-8" aria-label="Other places">
        {prev ? (
          <button type="button" onClick={() => openStop(prev.id)} className="flex min-w-0 flex-1 items-center gap-3 rounded-3xl border border-line p-4 text-left transition hover:bg-paper-2">
            <ArrowLeft className="size-5 shrink-0 text-muted" aria-hidden />
            <span className="min-w-0">
              <span className="block text-[13.5px] text-muted">Before</span>
              <span className="block truncate text-[16px] font-medium">{prev.title}</span>
            </span>
          </button>
        ) : (
          <span className="flex-1" />
        )}
        {next ? (
          <button type="button" onClick={() => openStop(next.id)} className="flex min-w-0 flex-1 items-center justify-end gap-3 rounded-3xl border border-line p-4 text-right transition hover:bg-paper-2">
            <span className="min-w-0">
              <span className="block text-[13.5px] text-muted">Next</span>
              <span className="block truncate text-[16px] font-medium">{next.title}</span>
            </span>
            <ArrowRight className="size-5 shrink-0 text-muted" aria-hidden />
          </button>
        ) : (
          <span className="flex-1" />
        )}
      </nav>
    </article>
  );
}

const NOTE_LIMIT = 280;

function MemoryEditor({ stop }: { stop: Stop }) {
  const { progress, saveMemory } = useTour();
  const saved = progress.memories[stop.id];
  const [note, setNote] = useState(saved?.note ?? "");
  const [photo, setPhoto] = useState<string | undefined>(saved?.photo);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const dirty = note.trim() !== (saved?.note ?? "") || photo !== saved?.photo;
  const tooLong = note.length > NOTE_LIMIT;

  async function onFile(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setStatus(null);
    try {
      setPhoto(await fileToThumbnail(file));
    } catch (e) {
      setStatus({ ok: false, text: e instanceof Error ? e.message : "That photo could not be added." });
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function save() {
    if (tooLong) return;
    const ok = saveMemory(stop.id, { note: note.trim() || undefined, photo });
    setStatus(ok ? { ok: true, text: "Saved on this device." } : { ok: false, text: "There is no room left on this device for the photo. Try saving the note alone." });
  }

  return (
    <section className="mx-6 mt-7 rounded-3xl border border-line bg-card p-5 md:mx-8">
      <h3 className="text-[19px] font-semibold">Your note</h3>
      <label htmlFor={`note-${stop.id}`} className="mt-1 block text-[15px] text-muted">
        A line or a photo to remember this place.
      </label>
      <textarea
        id={`note-${stop.id}`}
        value={note}
        onChange={(e) => {
          setNote(e.target.value);
          setStatus(null);
        }}
        rows={3}
        placeholder="What do you want to remember?"
        aria-invalid={tooLong}
        className={cn("mt-3 w-full resize-none rounded-2xl border bg-paper/60 p-4 text-[17px] leading-relaxed outline-none placeholder:text-muted/70 focus:bg-card", tooLong ? "border-brand" : "border-line focus:border-ink/40")}
      />
      <p className={cn("mt-1 min-h-5 text-[14px]", tooLong || status?.ok === false ? "text-brand-deep" : "text-pine")} role="status">
        {tooLong ? `Please keep it under ${NOTE_LIMIT} letters.` : status?.text}
      </p>

      {photo && (
        <div className="relative mt-2 overflow-hidden rounded-2xl">
          <img src={photo} alt="Your photo" className="max-h-64 w-full object-cover" />
          <button type="button" onClick={() => setPhoto(undefined)} className="absolute top-2 right-2 grid size-11 place-items-center rounded-full bg-night/65 text-white backdrop-blur hover:bg-night/85" aria-label="Remove photo">
            <Trash2 className="size-5" />
          </button>
        </div>
      )}

      <div className="mt-3 flex flex-wrap gap-3">
        <input ref={fileRef} type="file" accept="image/*" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} aria-label="Add a photo" />
        <button type="button" onClick={() => fileRef.current?.click()} disabled={busy} className="inline-flex h-12 items-center gap-2 rounded-full border border-line-strong px-5 text-[16px] font-semibold transition hover:bg-paper-2 disabled:opacity-50">
          <Camera className="size-5" aria-hidden />
          {busy ? "One moment…" : photo ? "Change photo" : "Add a photo"}
        </button>
        <button type="button" onClick={save} disabled={!dirty || tooLong} className="inline-flex h-12 items-center rounded-full bg-ink px-6 text-[16px] font-semibold text-white transition hover:bg-night-2 disabled:opacity-35">
          Save
        </button>
      </div>
    </section>
  );
}
