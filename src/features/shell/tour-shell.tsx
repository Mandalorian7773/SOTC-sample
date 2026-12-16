"use client";

import { usePathname } from "next/navigation";
import { MotionConfig, motion, useMotionValueEvent, useScroll } from "motion/react";
import { MessageCircle } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Cursor } from "@/components/ui/cursor";
import { Curtain } from "@/components/ui/curtain";
import { AssistantPanel } from "@/features/assistant/assistant-panel";
import { StopSheet } from "@/features/stop/stop-sheet";
import { UpdatesPanel } from "@/features/updates/updates-panel";
import { cn } from "@/lib/cn";
import { BottomTabs } from "./bottom-tabs";
import { sectionOf } from "./nav";
import { PreviewPanel } from "./preview-panel";
import { SharePanel } from "./share-panel";
import { Toaster } from "./toaster";
import { TopBar } from "./top-bar";
import { useTour, useTourUi } from "./tour-context";
import { TourFooter } from "./tour-footer";

export function TourShell({ children }: { children: ReactNode }) {
  const { tour } = useTour();
  const { openPanel, panel, activeStopId } = useTourUi();
  const pathname = usePathname();
  const section = sectionOf(pathname, tour.slug);
  const isMap = section === "map";

  // The Ask button steps aside while the opening screen fills the view.
  const { scrollY } = useScroll();
  const [pastHero, setPastHero] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setPastHero(y > 260));
  const askHidden = Boolean(panel || activeStopId) || (section === "home" && !pastHero);

  if (pathname.endsWith("/print")) return <MotionConfig reducedMotion="user">{children}</MotionConfig>;

  return (
    <MotionConfig reducedMotion="user">
      <Curtain />
      <Cursor />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[2000] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:text-white">
        Skip to content
      </a>
      <TopBar />
      <main id="main" className={cn(!isMap && "pb-[calc(var(--tab-h)+env(safe-area-inset-bottom,0px))] md:pb-0")}>
        {children}
        {!isMap && <TourFooter />}
      </main>
      <BottomTabs />

      <motion.button
        type="button"
        onClick={() => openPanel("assistant")}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: askHidden ? 0 : 1, opacity: askHidden ? 0 : 1 }}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        transition={{ type: "spring", stiffness: 380, damping: 24 }}
        tabIndex={askHidden ? -1 : 0}
        aria-hidden={askHidden}
        className={cn(
          "no-print fixed right-4 z-[1100] flex h-14 items-center gap-2 rounded-full bg-brand pr-6 pl-5 text-[16px] font-semibold text-white shadow-float md:right-8 md:bottom-8",
          isMap ? "bottom-[calc(var(--tab-h)+env(safe-area-inset-bottom,0px)+190px)]" : "bottom-[calc(var(--tab-h)+env(safe-area-inset-bottom,0px)+16px)]",
        )}
      >
        <MessageCircle className="size-5" aria-hidden />
        Ask
      </motion.button>

      <StopSheet />
      <AssistantPanel />
      <UpdatesPanel />
      <SharePanel />
      <PreviewPanel />
      <Toaster />
    </MotionConfig>
  );
}
