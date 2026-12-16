import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DayScreen } from "@/features/itinerary/day-screen";
import { getTour, listTourSlugs } from "@/services/tour-service";

export async function generateStaticParams() {
  const slugs = await listTourSlugs();
  const params: { tourId: string; day: string }[] = [];
  for (const tourId of slugs) {
    const tour = await getTour(tourId);
    tour?.days.forEach((d) => params.push({ tourId, day: String(d.dayNumber) }));
  }
  return params;
}

export async function generateMetadata({ params }: PageProps<"/tour/[tourId]/day/[day]">): Promise<Metadata> {
  "use cache";
  const { tourId, day } = await params;
  const tour = await getTour(tourId);
  const found = tour?.days[Number(day) - 1];
  return { title: found ? `Day ${found.dayNumber}: ${found.title}` : "Day not found" };
}

export default async function DayPage({ params }: PageProps<"/tour/[tourId]/day/[day]">) {
  const { tourId, day } = await params;
  const dayNumber = Number(day);
  const tour = await getTour(tourId);
  if (!tour || !Number.isInteger(dayNumber) || !tour.days[dayNumber - 1]) notFound();
  return <DayScreen dayNumber={dayNumber} />;
}
