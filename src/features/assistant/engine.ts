import type { Progress } from "@/domain/progress.schema";
import type { Stop, Tour, TourDay } from "@/domain/tour.schema";
import { computeStats, nextUp } from "@/features/gamification/engine";
import { formatClock } from "@/lib/format";
import { googleMapsDirectionsUrl } from "@/lib/geo";
import { searchTour } from "@/lib/search";

/**
 * A small, rule-based helper. Every answer is put together from the tour
 * document, so it cannot invent facts. It has no live data and cannot reach a
 * person. `AssistantEngine` is the seam where an AI service could later sit.
 */
export type AssistantAction = { type: "link"; label: string; href: string } | { type: "stop"; label: string; stopId: string } | { type: "external"; label: string; url: string };

export interface AssistantReply {
  text: string;
  bullets?: string[];
  actions?: AssistantAction[];
}

export interface AssistantContext {
  tour: Tour;
  progress: Progress;
  /** The day the traveller is looking at, or the demo day. */
  focusDay: number;
}

export type AssistantEngine = (query: string, ctx: AssistantContext) => AssistantReply;

export const SUGGESTED_PROMPTS = ["What's next?", "Where do we meet?", "What meals are included?", "I need help"];

const words = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 4);

function matchStop(tour: Tour, query: string): { stop: Stop; day: TourDay } | null {
  const q = new Set(words(query));
  let best: { stop: Stop; day: TourDay; score: number } | null = null;
  for (const day of tour.days) {
    for (const stop of day.stops) {
      const score = words(stop.title).filter((w) => q.has(w)).length;
      if (score > 0 && (!best || score > best.score)) best = { stop, day, score };
    }
  }
  return best;
}

function resolveDay(tour: Tour, query: string, focusDay: number): TourDay {
  const explicit = query.match(/day\s*(\d{1,2})/i);
  let n = explicit ? Number(explicit[1]) : focusDay;
  if (/tomorrow/i.test(query)) n = focusDay + 1;
  return tour.days[Math.min(Math.max(n, 1), tour.days.length) - 1];
}

export const answer: AssistantEngine = (query, { tour, progress, focusDay }) => {
  const q = query.toLowerCase();
  const base = `/tour/${tour.slug}`;
  const day = resolveDay(tour, query, focusDay);
  const openDay: AssistantAction = { type: "link", label: `Open Day ${day.dayNumber}`, href: `${base}/day/${day.dayNumber}` };
  const matched = matchStop(tour, query);

  if (/(help|assist|emergenc|urgent|lost|sick|doctor|hospital|police|stolen)/.test(q)) {
    return {
      text: "In an emergency, call the local emergency number first, then your tour manager.",
      bullets: tour.contacts.map((c) => `${c.label}: ${c.phone ?? c.note}`),
      actions: [{ type: "link", label: "Help and contacts", href: `${base}/trip#help` }],
    };
  }

  if (/(weather|forecast|rain|flight status|delay|on time|traffic|live)/.test(q)) {
    return { text: "I can't see live weather, flights or traffic in this demo. I can tell you anything that is in your itinerary.", actions: [openDay] };
  }

  if (/(meet|gather|pick ?up|lobby|what time)/.test(q)) {
    const mp = day.meetingPoint;
    return { text: mp ? `Day ${day.dayNumber}: meet at ${mp.label}${mp.time ? ` at ${mp.time}` : ""}.` : `Your tour manager will share the meeting point for Day ${day.dayNumber}.`, actions: [openDay] };
  }

  if (/(direction|navigate|how do i get|how to reach|take me)/.test(q)) {
    const target = matched?.stop ?? nextUp(tour, progress)?.stop;
    if (!target?.location) return { text: "Tell me the name of a place on your trip and I'll open directions.", actions: [{ type: "link", label: "Open the map", href: `${base}/map` }] };
    return { text: `Here are directions to ${target.title}.`, actions: [{ type: "external", label: "Open in Google Maps", url: googleMapsDirectionsUrl(target.location.coordinates) }] };
  }

  if (/(meal|breakfast|lunch|dinner|eat|food|vegetarian|jain|included)/.test(q)) {
    const meal = (label: string, note: string | null) => `${label}: ${note ? `included. ${note}` : "not on this day"}`;
    return {
      text: `Meals on Day ${day.dayNumber}:`,
      bullets: [meal("Breakfast", day.meals.breakfast), meal("Lunch", day.meals.lunch), meal("Dinner", day.meals.dinner)],
      actions: [{ type: "link", label: "All meals", href: `${base}/trip#meals` }],
    };
  }

  if (/(next|now|upcoming|after this)/.test(q)) {
    const next = nextUp(tour, progress);
    if (!next) return { text: "Everything on your trip is ticked off. Your passport is complete.", actions: [{ type: "link", label: "Open passport", href: `${base}/passport` }] };
    return {
      text: `Next is ${next.stop.title}, on Day ${next.day.dayNumber}${next.stop.time ? `, around ${formatClock(next.stop.time)}` : ""}.`,
      bullets: [next.stop.summary],
      actions: [{ type: "stop", label: "See this place", stopId: next.stop.id }],
    };
  }

  if (/(hotel|stay|sleep|room|check.?in)/.test(q)) {
    return { text: day.stay ? `On Day ${day.dayNumber} you stay in ${day.stay}. The hotel name appears once your booking is confirmed.` : `There is no overnight stay on Day ${day.dayNumber}.`, actions: [{ type: "link", label: "All hotels", href: `${base}/trip#hotels` }] };
  }

  if (/(remember|tip|wear|dress|bring|carry|pack|know)/.test(q)) {
    if (matched) return { text: `Good to know for ${matched.stop.title}:`, bullets: matched.stop.tips.length ? matched.stop.tips : [matched.stop.summary], actions: [{ type: "stop", label: "See this place", stopId: matched.stop.id }] };
    return { text: `Remember for Day ${day.dayNumber}:`, bullets: day.remember, actions: [openDay] };
  }

  if (/(money|currency|cash|time difference|plug|adapter|language)/.test(q)) {
    return { text: `Good to know about ${tour.country}:`, bullets: tour.facts.map((f) => `${f.label}: ${f.value}`), actions: [{ type: "link", label: "Trip info", href: `${base}/trip#know` }] };
  }

  if (/(stamp|passport|progress)/.test(q)) {
    const stats = computeStats(tour, progress);
    return { text: `You have collected ${stats.stampsEarned} of ${stats.stamps.length} stamps.`, actions: [{ type: "link", label: "Open passport", href: `${base}/passport` }] };
  }

  if (/(today|schedule|plan|itinerary|day\s*\d|tomorrow)/.test(q) && !matched) {
    return { text: `Day ${day.dayNumber}: ${day.title}`, bullets: day.stops.map((s) => `${s.time ? `${formatClock(s.time)}  ` : ""}${s.title}`), actions: [openDay] };
  }

  if (matched) {
    return { text: `${matched.stop.title} is on Day ${matched.day.dayNumber}. ${matched.stop.summary}`, actions: [{ type: "stop", label: "See this place", stopId: matched.stop.id }] };
  }

  // Nothing matched a rule: fall back to searching the itinerary.
  const found = searchTour(tour, query);
  if (found.length > 0) {
    return {
      text: "Here is what I found in your trip:",
      actions: found.map((r) => ("stopId" in r.target ? { type: "stop" as const, label: r.title, stopId: r.target.stopId } : { type: "link" as const, label: r.title, href: r.target.href })),
    };
  }
  return { text: "I can tell you what's next, where to meet, which meals are included, or what to remember for a place. Try one of the questions below." };
};
