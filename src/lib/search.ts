import type { Tour } from "@/domain/tour.schema";

export interface SearchResult {
  title: string;
  target: { stopId: string } | { href: string };
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

/** Finds places and days whose text contains every word of the query. */
export function searchTour(tour: Tour, query: string, limit = 4): SearchResult[] {
  const terms = norm(query).split(/\s+/).filter((t) => t.length > 2);
  if (terms.length === 0) return [];
  const results: (SearchResult & { score: number })[] = [];
  const score = (title: string, body: string) => {
    const t = norm(title);
    const all = `${t} ${norm(body)}`;
    if (!terms.every((term) => all.includes(term))) return 0;
    return terms.reduce((n, term) => n + (t.includes(term) ? 3 : 1), 0);
  };
  for (const day of tour.days) {
    const d = score(`Day ${day.dayNumber} ${day.title}`, `${day.kicker} ${day.regionLabel}`);
    if (d) results.push({ title: `Day ${day.dayNumber}: ${day.title}`, target: { href: `/tour/${tour.slug}/day/${day.dayNumber}` }, score: d });
    for (const stop of day.stops) {
      const s = score(stop.title, `${stop.summary} ${stop.about}`);
      if (s) results.push({ title: stop.title, target: { stopId: stop.id }, score: s + 1 });
    }
  }
  return results.sort((a, b) => b.score - a.score).slice(0, limit).map(({ title, target }) => ({ title, target }));
}
