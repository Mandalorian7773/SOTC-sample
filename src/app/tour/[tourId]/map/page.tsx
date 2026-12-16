import type { Metadata } from "next";
import { Suspense } from "react";
import { MapExplorer } from "@/features/map/map-explorer";

export const metadata: Metadata = { title: "Map" };

export default function TourMapPage() {
  return (
    <Suspense fallback={<div className="skeleton fixed inset-x-0 top-[var(--nav-h)] bottom-0" role="status" aria-label="Loading map" />}>
      <MapExplorer />
    </Suspense>
  );
}
