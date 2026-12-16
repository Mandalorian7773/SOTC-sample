import type { Coordinates } from "@/domain/tour.schema";

export const at = (lat: number, lng: number): Coordinates => ({ lat, lng });

/** The same simple meal plan on every day of the sample tours. */
export const HOTEL_BREAKFAST = "At your hotel";
export const INDIAN_LUNCH = "At an Indian restaurant";
export const GROUP_DINNER = "Group dinner, vegetarian and Jain options";

export const SAMPLE_DISCLAIMER = "Sample itinerary for a concept demo. Not an official SOTC package. The places are real; timings, meals and hotels are examples.";
