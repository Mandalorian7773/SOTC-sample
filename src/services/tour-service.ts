import { cacheLife } from "next/cache";
import type { Tour, TourSummary } from "@/domain/tour.schema";
import { createTourRepository } from "./tour-repository";

/**
 * Server-side entry points used by routes. Results are cached so a future
 * remote repository is not hit on every request.
 */
export async function getTour(slug: string): Promise<Tour | null> {
  "use cache";
  cacheLife("hours");
  return createTourRepository().findBySlug(slug);
}

export async function listTours(): Promise<TourSummary[]> {
  "use cache";
  cacheLife("hours");
  return createTourRepository().list();
}

export async function listTourSlugs(): Promise<string[]> {
  "use cache";
  cacheLife("hours");
  return createTourRepository().listSlugs();
}
