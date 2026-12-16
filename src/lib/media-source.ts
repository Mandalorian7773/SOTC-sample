import type { Media } from "@/domain/tour.schema";
import localMedia from "@/data/media.local.json";

interface LocalCopy {
  src: string;
  width: number;
  height: number;
}

const local = localMedia as Record<string, LocalCopy>;

/**
 * Where a photo is actually served from. If `scripts/vendor-media.mjs` has
 * copied it into `public/media`, the local file is used (and resized by
 * Next.js); otherwise it is loaded from Wikimedia Commons. Credits always come
 * from the manifest, whichever source is used.
 */
export function localCopyOf(media: Media): LocalCopy | null {
  return local[media.id] ?? null;
}
