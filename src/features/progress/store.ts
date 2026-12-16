import { ProgressSchema, type Memory, type Preview, type Progress } from "@/domain/progress.schema";
import type { Tour } from "@/domain/tour.schema";

/**
 * Where progress is kept. The demo stores it on the device; a real product
 * would add a synced implementation behind the same interface.
 */
export interface ProgressPersistence {
  load(tourSlug: string): unknown | null;
  save(tourSlug: string, progress: Progress): void;
  clear(tourSlug: string): void;
}

const KEY = (slug: string) => `sotc-journey:v3:${slug}`;

export const localPersistence: ProgressPersistence = {
  load(slug) {
    try {
      const raw = window.localStorage.getItem(KEY(slug));
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
  save(slug, progress) {
    window.localStorage.setItem(KEY(slug), JSON.stringify(progress));
  },
  clear(slug) {
    try {
      window.localStorage.removeItem(KEY(slug));
    } catch {
      /* storage unavailable: nothing to clear */
    }
  },
};

/** Places on days before `dayNumber`: what "being on day N" means has been seen. */
function visitedBefore(tour: Tour, dayNumber: number): Record<string, boolean> {
  const visited: Record<string, boolean> = {};
  for (const day of tour.days) {
    if (day.dayNumber >= dayNumber) break;
    for (const stop of day.stops) visited[stop.id] = true;
  }
  return visited;
}

/** The demo opens on Day 1 with nothing visited yet, like the first morning of a real trip. */
export function createInitialProgress(): Progress {
  return { version: 3, visited: {}, memories: {}, tried: {}, checklist: {}, preview: { phase: "during", dayNumber: 1 }, readUpdates: [], changeApplied: false };
}

type Listener = () => void;

export class ProgressStore {
  private state: Progress;
  private readonly initial: Progress;
  private listeners = new Set<Listener>();
  private hydrated = false;

  constructor(
    private readonly tour: Tour,
    private readonly persistence: ProgressPersistence = localPersistence,
  ) {
    this.initial = createInitialProgress();
    this.state = this.initial;
  }

  subscribe = (listener: Listener) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };
  getSnapshot = () => this.state;
  getServerSnapshot = () => this.initial;

  /** Reads saved progress once, after mount, so server and client markup agree. */
  hydrate() {
    if (this.hydrated) return;
    this.hydrated = true;
    const parsed = ProgressSchema.safeParse(this.persistence.load(this.tour.slug));
    if (!parsed.success) return;
    const dayNumber = Math.min(parsed.data.preview.dayNumber, this.tour.days.length);
    this.state = { ...parsed.data, preview: { ...parsed.data.preview, dayNumber } };
    this.emit();
  }

  private emit() {
    this.listeners.forEach((l) => l());
  }

  /** Returns false when the device refuses the write (private mode, or no room for a photo). */
  private commit(next: Progress): boolean {
    try {
      this.persistence.save(this.tour.slug, next);
    } catch {
      return false;
    }
    this.state = next;
    this.emit();
    return true;
  }

  toggleVisited(stopId: string): boolean {
    const now = !this.state.visited[stopId];
    this.commit({ ...this.state, visited: { ...this.state.visited, [stopId]: now } });
    return now;
  }

  saveMemory(stopId: string, memory: Memory): boolean {
    const memories = { ...this.state.memories };
    if (!memory.note && !memory.photo) delete memories[stopId];
    else memories[stopId] = memory;
    return this.commit({ ...this.state, memories });
  }

  toggleTried(id: string) {
    this.commit({ ...this.state, tried: { ...this.state.tried, [id]: !this.state.tried[id] } });
  }

  toggleChecklist(id: string) {
    this.commit({ ...this.state, checklist: { ...this.state.checklist, [id]: !this.state.checklist[id] } });
  }

  setStartDate(startDate: string | undefined) {
    this.commit({ ...this.state, startDate });
  }

  /** Moves the demo clock: earlier days become visited, later ones are cleared. */
  setPreview(preview: Preview) {
    const upTo = preview.phase === "before" ? 1 : preview.phase === "after" ? this.tour.days.length + 1 : preview.dayNumber;
    this.commit({ ...this.state, preview, visited: visitedBefore(this.tour, upTo) });
  }

  markUpdatesRead(ids: string[]) {
    const merged = Array.from(new Set([...this.state.readUpdates, ...ids]));
    if (merged.length !== this.state.readUpdates.length) this.commit({ ...this.state, readUpdates: merged });
  }

  setChangeApplied(changeApplied: boolean) {
    this.commit({ ...this.state, changeApplied });
  }

  reset() {
    this.persistence.clear(this.tour.slug);
    this.state = this.initial;
    this.emit();
  }
}
