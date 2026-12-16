"use client";

import { AnimatePresence, motion, useDragControls } from "motion/react";
import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useIsDesktop } from "@/lib/use-media-query";

interface SheetProps {
  open: boolean;
  onClose(): void;
  title: string;
  children: ReactNode;
  /** `detail` is a tall reading panel; `panel` is a compact utility drawer. */
  size?: "detail" | "panel";
  /** Hide the default header (the content draws its own). */
  bare?: boolean;
}

const FOCUSABLE = 'a[href],button:not([disabled]),input,textarea,select,[tabindex]:not([tabindex="-1"])';

/**
 * One overlay pattern for the whole product: a bottom sheet on phones (drag down
 * to dismiss) and a side drawer on larger screens. Traps focus, closes on Escape
 * and restores focus to whatever opened it.
 */
export function Sheet({ open, onClose, title, children, size = "panel", bare = false }: SheetProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const dragControls = useDragControls();
  const isDesktop = useIsDesktop();

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    const frame = requestAnimationFrame(() => panelRef.current?.focus());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      const nodes = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((n) => n.offsetParent !== null);
      if (nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panelRef.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="no-print fixed inset-0 z-[1200]">
          <motion.div
            className="absolute inset-0 bg-night/45 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            aria-hidden
          />
          <motion.div
            key={isDesktop ? "drawer" : "sheet"}
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            tabIndex={-1}
            className={cn(
              "absolute flex flex-col overflow-hidden bg-card shadow-float outline-none",
              isDesktop ? "inset-y-0 right-0 rounded-l-[28px]" : "inset-x-0 bottom-0 rounded-t-[28px]",
              isDesktop ? (size === "detail" ? "w-[min(560px,92vw)]" : "w-[min(440px,92vw)]") : size === "detail" ? "h-[94dvh]" : "max-h-[88dvh]",
            )}
            initial={isDesktop ? { x: "100%" } : { y: "100%" }}
            animate={isDesktop ? { x: 0 } : { y: 0 }}
            exit={isDesktop ? { x: "100%" } : { y: "100%" }}
            transition={{ type: "spring", stiffness: 330, damping: 36 }}
            drag={isDesktop ? false : "y"}
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 120 || info.velocity.y > 600) onClose();
            }}
          >
            {!isDesktop && (
              <div className="absolute inset-x-0 top-0 z-20 flex h-7 cursor-grab touch-none items-start justify-center pt-2 active:cursor-grabbing" onPointerDown={(e) => dragControls.start(e)}>
                <span className={cn("h-1 w-10 rounded-full", bare ? "bg-white/70 shadow-sm" : "bg-ink/15")} />
              </div>
            )}
            <SheetBody title={title} onClose={onClose} bare={bare}>
              {children}
            </SheetBody>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function SheetBody({ title, onClose, bare, children }: { title: string; onClose(): void; bare: boolean; children: ReactNode }) {
  return (
    <>
      {bare ? (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 z-30 grid size-10 place-items-center rounded-full bg-night/55 text-white backdrop-blur-md transition hover:bg-night/80"
        >
          <X className="size-5" />
        </button>
      ) : (
        <header className="flex shrink-0 items-center justify-between gap-4 border-b border-line px-5 pt-7 pb-4 md:pt-5">
          <h2 className="font-display text-2xl">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="grid size-10 place-items-center rounded-full bg-paper-2 text-ink transition hover:bg-paper-3">
            <X className="size-5" />
          </button>
        </header>
      )}
      <div className="pb-safe min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
    </>
  );
}
