import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TourProvider } from "@/features/shell/tour-context";
import { TourShell } from "@/features/shell/tour-shell";
import { getTour, listTourSlugs } from "@/services/tour-service";

/** Every published tour is prerendered; new slugs render on first request. */
export async function generateStaticParams() {
  return (await listTourSlugs()).map((tourId) => ({ tourId }));
}

export async function generateMetadata({ params }: LayoutProps<"/tour/[tourId]">): Promise<Metadata> {
  "use cache";
  const { tourId } = await params;
  const tour = await getTour(tourId);
  if (!tour) return { title: "Journey not found" };
  return {
    title: { default: tour.title, template: `%s · ${tour.shortTitle} · SOTC Journey (concept)` },
    description: `${tour.tagline} ${tour.disclaimer}`,
  };
}

export default async function TourLayout({ children, params }: LayoutProps<"/tour/[tourId]">) {
  const { tourId } = await params;
  const tour = await getTour(tourId);
  if (!tour) notFound();
  return (
    <TourProvider tour={tour}>
      <TourShell>{children}</TourShell>
    </TourProvider>
  );
}
