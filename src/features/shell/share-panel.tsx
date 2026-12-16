"use client";

import Link from "next/link";
import { CalendarPlus, Check, Copy, MessageCircle, Printer, Share2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Sheet } from "@/components/ui/sheet";
import { cn } from "@/lib/cn";
import { addDays, formatDate } from "@/lib/format";
import { buildTourCalendar, downloadTextFile } from "@/lib/ics";
import { copyText, whatsappShareUrl } from "@/lib/share";
import { useOrigin } from "@/lib/use-origin";
import { useTour, useTourUi } from "./tour-context";

function Row({ icon, title, body, children }: { icon: ReactNode; title: string; body: string; children: ReactNode }) {
  return (
    <div className="flex gap-3.5 border-b border-line py-5 last:border-0">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-paper-2 text-ink">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="text-[17px] font-semibold">{title}</p>
        <p className="mt-0.5 text-[14.5px] leading-snug text-muted">{body}</p>
        <div className="mt-3">{children}</div>
      </div>
    </div>
  );
}

const btn = "inline-flex h-11 items-center gap-2 rounded-full px-5 text-[14.5px] font-semibold transition";

export function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d && y >= 2020 && y <= 2100;
}

export function SharePanel() {
  const { tour, progress, setStartDate } = useTour();
  const { panel, closePanel } = useTourUi();
  const origin = useOrigin();
  const url = `${origin}/tour/${tour.slug}`;
  const [copied, setCopied] = useState<"idle" | "done" | "failed">("idle");
  const [dateDraft, setDateDraft] = useState(progress.startDate ?? "");
  const dateValid = isValidIsoDate(dateDraft);
  const canNativeShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  async function copy() {
    const ok = await copyText(url);
    setCopied(ok ? "done" : "failed");
    window.setTimeout(() => setCopied("idle"), 2200);
  }

  function exportCalendar() {
    if (!dateValid) return;
    setStartDate(dateDraft);
    downloadTextFile(`${tour.slug}.ics`, buildTourCalendar(tour, dateDraft, url), "text/calendar;charset=utf-8");
  }

  return (
    <Sheet open={panel === "share"} onClose={closePanel} title="Share">
      <div className="px-5 pb-6">
        <Row icon={<MessageCircle className="size-5" />} title="Share on WhatsApp" body="Send your trip to family in one tap.">
          <div className="flex flex-wrap gap-2">
            <a href={whatsappShareUrl(tour, url)} target="_blank" rel="noreferrer" className={cn(btn, "bg-[#128c4b] text-white hover:bg-[#0e7340]")}>
              <MessageCircle className="size-4" aria-hidden />
              Share itinerary
            </a>
            {canNativeShare && (
              <button type="button" onClick={() => navigator.share({ title: tour.title, text: tour.tagline, url }).catch(() => undefined)} className={cn(btn, "border border-line-strong hover:bg-paper-2")}>
                <Share2 className="size-4" aria-hidden />
                More options
              </button>
            )}
          </div>
        </Row>

        <Row icon={<Copy className="size-5" />} title="Copy your trip link" body="One link opens the whole trip. No app, no sign-in.">
          <div className="flex items-center gap-2 rounded-full border border-line-strong bg-paper/60 py-1 pr-1 pl-4">
            <span className="min-w-0 flex-1 truncate font-mono text-[12px] text-ink-2">{url.replace(/^https?:\/\//, "")}</span>
            <button type="button" onClick={copy} className={cn(btn, "h-9 shrink-0", copied === "done" ? "bg-pine text-white" : "bg-ink text-white hover:bg-night-2")}>
              {copied === "done" ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
              {copied === "done" ? "Copied" : copied === "failed" ? "Copy failed" : "Copy"}
            </button>
          </div>
          <span className="sr-only" role="status">
            {copied === "done" ? "Link copied to clipboard" : ""}
          </span>
        </Row>

        <Row icon={<CalendarPlus className="size-5" />} title="Add to your calendar" body="Pick the first day of your trip to add every day to your phone calendar.">
          <label htmlFor="start-date" className="block text-[12px] font-medium text-ink-2">
            First day of your trip
          </label>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <input id="start-date" type="date" value={dateDraft} onChange={(e) => setDateDraft(e.target.value)} min="2020-01-01" max="2100-12-31" aria-invalid={dateDraft !== "" && !dateValid} aria-describedby="start-date-help" className="h-10 rounded-full border border-line-strong bg-paper/60 px-4 text-[14px] outline-none focus:border-ink/50" />
            <button type="button" onClick={exportCalendar} disabled={!dateValid} className={cn(btn, "bg-ink text-white hover:bg-night-2 disabled:opacity-35")}>
              Add to calendar
            </button>
          </div>
          <p id="start-date-help" className="mt-2 text-[12px] text-muted">
            {dateDraft !== "" && !dateValid ? <span className="text-brand-deep">Enter a valid date.</span> : dateValid ? `${formatDate(addDays(dateDraft, 0))} to ${formatDate(addDays(dateDraft, tour.durationDays - 1))}` : "Saved on this device only."}
          </p>
        </Row>

        <Row icon={<Printer className="size-5" />} title="Print or save as PDF" body="A clean paper version of the full itinerary.">
          <Link href={`/tour/${tour.slug}/print`} onClick={closePanel} className={cn(btn, "border border-line-strong hover:bg-paper-2")}>
            Open the print version
          </Link>
        </Row>

      </div>
    </Sheet>
  );
}
