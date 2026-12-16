"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { cn } from "@/lib/cn";
import { buildNav, sectionOf } from "./nav";
import { useTour } from "./tour-context";

/** Thumb-reach navigation for phones. */
export function BottomTabs() {
  const { tour, progress } = useTour();
  const pathname = usePathname();
  const section = sectionOf(pathname, tour.slug);
  const nav = buildNav(tour.slug, progress.preview.dayNumber);

  return (
    <nav aria-label="Sections" className="no-print pb-safe fixed inset-x-0 bottom-0 z-[1000] border-t border-line bg-paper/95 backdrop-blur-xl md:hidden">
      <ul className="mx-auto flex h-[var(--tab-h)] max-w-md items-stretch px-1">
        {nav.map((item) => {
          const active = item.id === section;
          return (
            <li key={item.id} className="flex-1">
              <Link href={item.href} aria-current={active ? "page" : undefined} className={cn("relative flex h-full flex-col items-center justify-center gap-1 text-[12px] font-medium transition-colors", active ? "text-ink" : "text-muted")}>
                {active && <motion.span layoutId="tab-indicator" className="absolute top-0 h-[3px] w-9 rounded-b-full bg-brand" transition={{ type: "spring", stiffness: 480, damping: 38 }} />}
                <item.icon className="size-[22px]" strokeWidth={active ? 2.2 : 1.8} aria-hidden />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
