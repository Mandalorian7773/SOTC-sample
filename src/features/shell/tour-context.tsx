"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import type { Memory, Preview, Progress } from "@/domain/progress.schema";
import type { StampMotif, Tour } from "@/domain/tour.schema";
import { computeStats, findStop, type JourneyStats } from "@/features/gamification/engine";
import { ProgressStore } from "@/features/progress/store";
import { applyChange } from "@/features/updates/engine";

export type PanelId = "assistant" | "updates" | "share" | "preview";

export interface Toast {
  id: string;
  title: string;
  body?: string;
  stamp?: { label: string; motif: StampMotif; seed: string };
  href?: string;
}

interface TourContextValue {
  /** The itinerary as the traveller should see it (with any applied change). */
  tour: Tour;
  /** The itinerary as first published. */
  baseTour: Tour;
  progress: Progress;
  stats: JourneyStats;
  toggleVisited(stopId: string): void;
  saveMemory(stopId: string, memory: Memory): boolean;
  toggleTried(id: string): void;
  toggleChecklist(id: string): void;
  setPreview(preview: Preview): void;
  setStartDate(date: string | undefined): void;
  setChangeApplied(applied: boolean): void;
  markUpdatesRead(ids: string[]): void;
  resetProgress(): void;
}

interface UiContextValue {
  activeStopId: string | null;
  openStop(stopId: string): void;
  closeStop(): void;
  panel: PanelId | null;
  openPanel(panel: PanelId): void;
  closePanel(): void;
  toasts: Toast[];
  pushToast(toast: Omit<Toast, "id">): void;
  dismissToast(id: string): void;
}

const TourContext = createContext<TourContextValue | null>(null);
const UiContext = createContext<UiContextValue | null>(null);

let toastSeq = 0;

export function TourProvider({ tour: baseTour, children }: { tour: Tour; children: ReactNode }) {
  const [store] = useState(() => new ProgressStore(baseTour));
  const progress = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);

  useEffect(() => {
    store.hydrate();
  }, [store]);

  const tour = useMemo(() => (progress.changeApplied ? applyChange(baseTour, baseTour.demoChange) : baseTour), [baseTour, progress.changeApplied]);
  const stats = useMemo(() => computeStats(tour, progress), [tour, progress]);

  const [activeStopId, setActiveStopId] = useState<string | null>(null);
  const [panel, setPanel] = useState<PanelId | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismissToast = useCallback((id: string) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const pushToast = useCallback((toast: Omit<Toast, "id">) => {
    const id = `toast-${++toastSeq}`;
    setToasts((t) => [...t.slice(-1), { ...toast, id }]);
  }, []);

  const tourValue = useMemo<TourContextValue>(
    () => ({
      tour,
      baseTour,
      progress,
      stats,
      toggleVisited(stopId) {
        const found = findStop(tour, stopId);
        if (!found || !store.toggleVisited(stopId)) return;
        const { stop } = found;
        pushToast(stop.stamp ? { title: "Stamp collected", body: stop.title, stamp: { ...stop.stamp, seed: stop.id }, href: `/tour/${tour.slug}/passport` } : { title: "Visited", body: stop.title });
      },
      saveMemory: (stopId, memory) => store.saveMemory(stopId, memory),
      toggleTried: (id) => store.toggleTried(id),
      toggleChecklist: (id) => store.toggleChecklist(id),
      setPreview: (preview) => store.setPreview(preview),
      setStartDate: (date) => store.setStartDate(date),
      setChangeApplied: (applied) => store.setChangeApplied(applied),
      markUpdatesRead: (ids) => store.markUpdatesRead(ids),
      resetProgress: () => store.reset(),
    }),
    [tour, baseTour, progress, stats, store, pushToast],
  );

  const uiValue = useMemo<UiContextValue>(
    () => ({
      activeStopId,
      openStop: (id) => {
        setPanel(null);
        setActiveStopId(id);
      },
      closeStop: () => setActiveStopId(null),
      panel,
      openPanel: (p) => {
        setActiveStopId(null);
        setPanel(p);
      },
      closePanel: () => setPanel(null),
      toasts,
      pushToast,
      dismissToast,
    }),
    [activeStopId, panel, toasts, pushToast, dismissToast],
  );

  return (
    <TourContext.Provider value={tourValue}>
      <UiContext.Provider value={uiValue}>{children}</UiContext.Provider>
    </TourContext.Provider>
  );
}

export function useTour(): TourContextValue {
  const ctx = useContext(TourContext);
  if (!ctx) throw new Error("useTour must be used inside <TourProvider>");
  return ctx;
}

export function useTourUi(): UiContextValue {
  const ctx = useContext(UiContext);
  if (!ctx) throw new Error("useTourUi must be used inside <TourProvider>");
  return ctx;
}

/** One calm colour per day, assigned by day number for any tour. */
export const DAY_COLORS = ["#c2452d", "#b9801f", "#3d7a5c", "#2c7a8a", "#3b5796", "#77498a", "#8a5a44", "#4f5f6e"];
export const dayColor = (dayNumber: number) => DAY_COLORS[(dayNumber - 1) % DAY_COLORS.length];
