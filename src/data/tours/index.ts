import type { TourInput } from "@/domain/tour.schema";
import { georgiaHighlightsDemo } from "./georgia-highlights-demo";
import { japanDiscoveryDemo } from "./japan-discovery-demo";

/**
 * The local "database". Adding a destination means adding a document here;
 * no component changes are needed.
 */
export const tourDocuments: Record<string, TourInput> = {
  [georgiaHighlightsDemo.slug]: georgiaHighlightsDemo,
  [japanDiscoveryDemo.slug]: japanDiscoveryDemo,
};
