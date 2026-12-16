import type { ImageLoaderProps } from "next/image";

/**
 * Photos are served straight from Wikimedia Commons' own thumbnail service at
 * its standard widths, so the browser gets a right-sized image without the app
 * proxying or re-hosting anything. Non-Commons sources pass through untouched.
 */
const COMMONS_PREFIX = "https://upload.wikimedia.org/wikipedia/commons/";
const STANDARD_WIDTHS = [330, 500, 960, 1280, 1920];

export function commonsThumb(rawSrc: string, width: number): string {
  const src = rawSrc.split("?")[0];
  if (!src.startsWith(COMMONS_PREFIX) || src.includes("/thumb/")) return src;
  const path = src.slice(COMMONS_PREFIX.length);
  const file = path.split("/").pop() ?? "";
  const target = STANDARD_WIDTHS.find((w) => w >= width) ?? STANDARD_WIDTHS[STANDARD_WIDTHS.length - 1];
  return `${COMMONS_PREFIX}thumb/${path}/${target}px-${file}`;
}

export default function imageLoader({ src, width }: ImageLoaderProps): string {
  return commonsThumb(src, width);
}
