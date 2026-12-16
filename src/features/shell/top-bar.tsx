"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { Bell, CalendarClock, Share2 } from "lucide-react";
import { useMemo, useState } from "react";
import { buildFeed } from "@/features/updates/engine";
import { cn } from "@/lib/cn";
import { HERO_SECTIONS, buildNav, sectionOf } from "./nav";
import { useTour, useTourUi } from "./tour-context";
import { Wordmark } from "./wordmark";

export function previewLabel(phase: "before" | "during" | "after", dayNumber: number): string {
  return phase === "before" ? "Before the trip" : phase === "after" ? "After the trip" : `Day ${dayNumber}`;
}

export function TopBar() {
  const { tour, baseTour, progress } = useTour();
  const { openPanel } = useTourUi();
  const pathname = usePathname();
  const section = sectionOf(pathname, tour.slug);
  const nav = buildNav(tour.slug, progress.preview.dayNumber);

  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 28));

  const unread = useMemo(() => buildFeed(baseTour, tour, progress).filter((u) => !progress.readUpdates.includes(u.id)).length, [baseTour, tour, progress]);
  const floating = HERO_SECTIONS.includes(section) && !scrolled;
  const action = cn("relative flex h-11 items-center gap-2 rounded-full px-3 text-[14px] font-medium transition-colors", floating ? "text-white hover:bg-white/15" : "text-ink hover:bg-ink/[0.06]");

  return (
    <header className={cn("no-print fixed inset-x-0 top-0 z-[1000] h-[var(--nav-h)] transition-[background-color,border-color] duration-300", floating ? "border-b border-transparent bg-gradient-to-b from-night/50 to-transparent" : "border-b border-line bg-paper/90 backdrop-blur-xl")}>
      <div className="mx-auto flex h-full max-w-[1500px] items-center gap-3 px-4 md:px-8">
        <Link href="/" aria-label="About this concept" className="shrink-0 rounded-md">
          <Wordmark tone={floating ? "light" : "ink"} />
        </Link>

        <nav aria-label="Sections" className="mx-auto hidden md:block">
          <ul className={cn("flex items-center gap-0.5 rounded-full p-1", floating ? "bg-white/12 backdrop-blur-md" : "bg-ink/[0.05]")}>
            {nav.map((item) => {
              const active = item.id === section;
              return (
                <li key={item.id}>
                  <Link href={item.href} aria-current={active ? "page" : undefined} className={cn("relative flex h-10 items-center rounded-full px-4 text-[14.5px] font-medium transition-colors lg:px-5", active ? (floating ? "text-ink" : "text-white") : floating ? "text-white/85 hover:text-white" : "text-ink-2 hover:text-ink")}>
                    {active && <motion.span layoutId="topnav-pill" className={cn("absolute inset-0 rounded-full", floating ? "bg-white" : "bg-ink")} transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                    <span className="relative">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ml-auto flex items-center md:ml-0">
          <button type="button" onClick={() => openPanel("preview")} className={cn(action, "border", floating ? "border-white/35" : "border-line-strong")} aria-label={`Demo is showing: ${previewLabel(progress.preview.phase, progress.preview.dayNumber)}. Change`}>
            <CalendarClock className="size-[18px]" aria-hidden />
            {previewLabel(progress.preview.phase, progress.preview.dayNumber)}
          </button>
          <button type="button" className={action} onClick={() => openPanel("updates")} aria-label={`Updates${unread ? `, ${unread} new` : ""}`}>
            <Bell className="size-5" aria-hidden />
            <span className="hidden xl:inline">Updates</span>
            {unread > 0 && <span className="absolute top-2.5 left-7 size-2.5 rounded-full bg-brand ring-2 ring-paper" aria-hidden />}
          </button>
          <button type="button" className={cn(action, "hidden sm:flex")} onClick={() => openPanel("share")} aria-label="Share this trip">
            <Share2 className="size-5" aria-hidden />
            <span className="hidden xl:inline">Share</span>
          </button>
        </div>
      </div>
    </header>
  );
}
