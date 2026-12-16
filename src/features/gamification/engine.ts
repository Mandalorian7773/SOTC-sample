import type { Progress } from "@/domain/progress.schema";
import type { Stop, Tour, TourDay } from "@/domain/tour.schema";

/**
 * Journey progress. Plain functions over the tour document and the traveller's
 * progress; nothing here knows about a particular destination.
 */

export interface DayProgress {
  visited: number;
  total: number;
  ratio: number;
  complete: boolean;
}

export interface StampState {
  stop: Stop;
  day: TourDay;
  earned: boolean;
}

export interface JourneyStats {
  stopsVisited: number;
  stopsTotal: number;
  journeyRatio: number;
  days: DayProgress[];
  stamps: StampState[];
  stampsEarned: number;
}

export const allStops = (tour: Tour): Stop[] => tour.days.flatMap((d) => d.stops);

export function findStop(tour: Tour, stopId: string): { stop: Stop; day: TourDay; index: number } | null {
  for (const day of tour.days) {
    const index = day.stops.findIndex((s) => s.id === stopId);
    if (index >= 0) return { stop: day.stops[index], day, index };
  }
  return null;
}

export function computeStats(tour: Tour, progress: Progress): JourneyStats {
  const stops = allStops(tour);
  const stopsVisited = stops.filter((s) => progress.visited[s.id]).length;
  const days = tour.days.map((day): DayProgress => {
    const visited = day.stops.filter((s) => progress.visited[s.id]).length;
    return { visited, total: day.stops.length, ratio: visited / day.stops.length, complete: visited === day.stops.length };
  });
  const stamps = tour.days.flatMap((day) => day.stops.filter((s) => s.stamp).map((stop) => ({ stop, day, earned: Boolean(progress.visited[stop.id]) })));
  return { stopsVisited, stopsTotal: stops.length, journeyRatio: stops.length ? stopsVisited / stops.length : 0, days, stamps, stampsEarned: stamps.filter((s) => s.earned).length };
}

/** The next place on the itinerary that is not ticked off yet. */
export function nextUp(tour: Tour, progress: Progress): { stop: Stop; day: TourDay } | null {
  const { phase, dayNumber } = progress.preview;
  if (phase === "after") return null;
  const from = phase === "before" ? 1 : dayNumber;
  for (const day of tour.days.slice(from - 1)) {
    const stop = day.stops.find((s) => !progress.visited[s.id]);
    if (stop) return { stop, day };
  }
  return null;
}
