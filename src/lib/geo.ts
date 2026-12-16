import type { Coordinates } from "@/domain/tour.schema";

/** A gently bowed line between two points, so map links never read as roads. */
export function arcBetween(a: Coordinates, b: Coordinates, bend = 0.16, segments = 20): Coordinates[] {
  const cx = (a.lng + b.lng) / 2 - (b.lat - a.lat) * bend;
  const cy = (a.lat + b.lat) / 2 + (b.lng - a.lng) * bend;
  return Array.from({ length: segments + 1 }, (_, i) => {
    const t = i / segments;
    const u = 1 - t;
    return { lng: u * u * a.lng + 2 * u * t * cx + t * t * b.lng, lat: u * u * a.lat + 2 * u * t * cy + t * t * b.lat };
  });
}

/** Opens the exact place in Google Maps. A plain link; no API key involved. */
export function googleMapsUrl(c: Coordinates): string {
  return `https://www.google.com/maps/search/?api=1&query=${c.lat},${c.lng}`;
}

export function googleMapsDirectionsUrl(c: Coordinates): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${c.lat},${c.lng}`;
}
