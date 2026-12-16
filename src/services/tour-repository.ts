import { TourSchema, type Tour, type TourSummary } from "@/domain/tour.schema";
import { tourDocuments } from "@/data/tours";

/**
 * The seam between the product and wherever itineraries live.
 *
 * Today: validated local documents. Tomorrow: a database, a headless CMS, or an
 * enterprise itinerary API. Screens depend on this interface only, so swapping
 * the source is a one-file change (see `createTourRepository`).
 */
export interface TourRepository {
  findBySlug(slug: string): Promise<Tour | null>;
  list(): Promise<TourSummary[]>;
  listSlugs(): Promise<string[]>;
}

export class TourValidationError extends Error {
  constructor(slug: string, issues: string[]) {
    super(`Tour document "${slug}" failed validation:\n- ${issues.join("\n- ")}`);
    this.name = "TourValidationError";
  }
}

function toSummary(tour: Tour): TourSummary {
  return {
    slug: tour.slug,
    title: tour.title,
    shortTitle: tour.shortTitle,
    destination: tour.destination,
    country: tour.country,
    durationDays: tour.durationDays,
    stopCount: tour.days.reduce((n, d) => n + d.stops.length, 0),
    cover: tour.cover,
  };
}

/** Reads authored documents bundled with the app and validates them once. */
export class LocalTourRepository implements TourRepository {
  private cache = new Map<string, Tour>();

  private parse(slug: string): Tour | null {
    const cached = this.cache.get(slug);
    if (cached) return cached;
    const raw = tourDocuments[slug];
    if (!raw) return null;
    const result = TourSchema.safeParse(raw);
    if (!result.success) {
      throw new TourValidationError(
        slug,
        result.error.issues.map((i) => `${i.path.join(".") || "(root)"}: ${i.message}`),
      );
    }
    this.cache.set(slug, result.data);
    return result.data;
  }

  async findBySlug(slug: string) {
    return this.parse(slug);
  }

  async list() {
    return Object.keys(tourDocuments)
      .map((slug) => this.parse(slug))
      .filter((t): t is Tour => t !== null)
      .map(toSummary);
  }

  async listSlugs() {
    return Object.keys(tourDocuments);
  }
}

let repository: TourRepository | null = null;

/** Single place to choose the data source (e.g. by environment) in a real deployment. */
export function createTourRepository(): TourRepository {
  repository ??= new LocalTourRepository();
  return repository;
}
