import type { Progress } from "@/domain/progress.schema";
import type { ItineraryChange, Tour, TourDay } from "@/domain/tour.schema";
import { nextUp } from "@/features/gamification/engine";
import { formatClock } from "@/lib/format";

/**
 * Trip updates. In this demo they are worked out on the device from the
 * itinerary and the chosen day; no live feed or push service is connected.
 */
export interface TripUpdate {
  id: string;
  kind: "change" | "next" | "meet" | "tomorrow" | "welcome" | "home";
  title: string;
  body: string;
  action?: { label: string; href?: string; stopId?: string };
  change?: { before: string[]; after: string[] };
}

/** Returns the tour as it reads once an itinerary change has been applied. */
export function applyChange(tour: Tour, change: ItineraryChange | undefined): Tour {
  if (!change) return tour;
  const days = tour.days.map((day): TourDay => {
    if (day.dayNumber !== change.dayNumber) return day;
    const byId = new Map(day.stops.map((s) => [s.id, s]));
    const stops = change.order.map((id) => {
      const stop = byId.get(id)!;
      const retime = change.retime[id];
      return retime ? { ...stop, period: retime.period, time: retime.time } : stop;
    });
    return { ...day, stops };
  });
  return { ...tour, days };
}

const lines = (day: TourDay) => day.stops.map((s) => (s.time ? `${formatClock(s.time)}  ${s.title}` : s.title));

export function buildFeed(baseTour: Tour, tour: Tour, progress: Progress): TripUpdate[] {
  const feed: TripUpdate[] = [];
  const { phase, dayNumber } = progress.preview;
  const base = `/tour/${tour.slug}`;

  if (progress.changeApplied && baseTour.demoChange) {
    const n = baseTour.demoChange.dayNumber;
    feed.push({
      id: "change",
      kind: "change",
      title: `Day ${n} has changed`,
      body: baseTour.demoChange.headline,
      action: { label: `Open Day ${n}`, href: `${base}/day/${n}` },
      change: { before: lines(baseTour.days[n - 1]), after: lines(tour.days[n - 1]) },
    });
  }

  if (phase === "before") {
    feed.push({ id: "welcome", kind: "welcome", title: "Your trip is ready to explore", body: `${tour.durationDays} days across ${tour.destination}. Have a look at each day before you fly.`, action: { label: "Start with Day 1", href: `${base}/day/1` } });
    return feed;
  }
  if (phase === "after") {
    feed.push({ id: "home", kind: "home", title: "Welcome home", body: "Your passport and notes stay here to look back on and share.", action: { label: "Open your passport", href: `${base}/passport` } });
    return feed;
  }

  const today = tour.days[dayNumber - 1];
  const tomorrow = tour.days[dayNumber];
  const next = nextUp(tour, progress);
  if (next) {
    feed.push({ id: `next-${next.stop.id}`, kind: "next", title: `Next: ${next.stop.title}`, body: `${next.stop.time ? `Around ${formatClock(next.stop.time)}. ` : ""}${next.stop.summary}`, action: { label: "See this place", stopId: next.stop.id } });
  }
  if (today?.meetingPoint) {
    feed.push({ id: `meet-${dayNumber}`, kind: "meet", title: `Meet at: ${today.meetingPoint.label}`, body: today.meetingPoint.time ? `Today at ${today.meetingPoint.time}.` : "Your tour manager will confirm the time.", action: { label: `Open Day ${dayNumber}`, href: `${base}/day/${dayNumber}` } });
  }
  if (tomorrow) {
    feed.push({ id: `tomorrow-${tomorrow.dayNumber}`, kind: "tomorrow", title: "Your next adventure awaits", body: `Tomorrow: ${tomorrow.title}. ${tomorrow.remember[0] ?? ""}`.trim(), action: { label: `See Day ${tomorrow.dayNumber}`, href: `${base}/day/${tomorrow.dayNumber}` } });
  }
  return feed;
}
