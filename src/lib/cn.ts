import clsx, { type ClassValue } from "clsx";

/** Small class-name combiner. Tailwind classes are authored so that conflicts don't arise. */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}
