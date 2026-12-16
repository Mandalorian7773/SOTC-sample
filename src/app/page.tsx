import { notFound } from "next/navigation";
import { IntroScreen, type IntroSample } from "@/features/intro/intro-screen";
import { formatClock } from "@/lib/format";
import { getTour, listTours } from "@/services/tour-service";

const FEATURED_SLUG = "georgia-highlights-demo";

export default async function HomePage() {
  const tours = await listTours();
  const featured = tours.find((t) => t.slug === FEATURED_SLUG) ?? tours[0];
  const tour = featured ? await getTour(featured.slug) : null;
  if (!featured || !tour) notFound();

  const day = tour.days[Math.min(2, tour.days.length - 1)];
  const stamped = tour.days[0].stops.find((s) => s.stamp) ?? tour.days[0].stops[0];
  const sample: IntroSample = {
    firstDayTitle: tour.days[0].title,
    dayNumber: day.dayNumber,
    dayTitle: day.title,
    dayCover: day.cover,
    stops: day.stops.map((s) => ({ title: s.title, time: s.time ? formatClock(s.time) : undefined })),
    stamp: { label: stamped.stamp?.label ?? tour.shortTitle, motif: stamped.stamp?.motif ?? "star", seed: stamped.id },
    lunch: tour.days[0].meals.lunch ?? "Included",
    images: Array.from(new Map(tour.days.map((d) => [d.cover.id, d.cover])).values()).slice(0, 5),
  };

  return <IntroScreen tours={tours} featured={featured} sample={sample} />;
}
