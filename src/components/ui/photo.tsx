"use client";

import Image from "next/image";
import { useState } from "react";
import { ImageOff } from "lucide-react";
import type { Media } from "@/domain/tour.schema";
import { cn } from "@/lib/cn";
import imageLoader from "@/lib/image-loader";
import { localCopyOf } from "@/lib/media-source";

interface PhotoProps {
  media: Media;
  sizes: string;
  className?: string;
  imgClassName?: string;
  /** Preload for above-the-fold hero imagery. */
  eager?: boolean;
  /** Show the photographer credit in the corner. */
  credit?: boolean;
}

/**
 * Every photograph in the product goes through here: responsive sizes, a soft
 * fade-in, a skeleton while loading and a dignified fallback if it fails.
 */
export function Photo({ media, sizes, className, imgClassName, eager = false, credit = false }: PhotoProps) {
  const [state, setState] = useState<"loading" | "loaded" | "error">("loading");
  // Callers may position the frame themselves; only apply defaults they have not overridden.
  const positioned = /(^|\s)(absolute|fixed|sticky)(\s|$)/.test(className ?? "");
  const hasBackground = /(^|\s)bg-/.test(className ?? "");
  // Prefer the copy bundled with the app; fall back to Wikimedia's thumbnail service.
  const localCopy = localCopyOf(media);
  const source = localCopy ? { src: localCopy.src } : { src: media.src, loader: imageLoader };
  return (
    <div className={cn("overflow-hidden", !positioned && "relative", !hasBackground && "bg-paper-3", className)}>
      {state === "error" ? (
        <div role="img" aria-label={media.alt} className="absolute inset-0 grid place-items-center bg-gradient-to-br from-paper-3 to-paper-2 text-muted">
          <div className="flex flex-col items-center gap-2 px-4 text-center">
            <ImageOff className="size-5" aria-hidden />
            <span className="text-xs">{media.alt}</span>
          </div>
        </div>
      ) : (
        <Image
          {...source}
          alt={media.alt}
          fill
          sizes={sizes}
          preload={eager}
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : undefined}
          onLoad={() => setState("loaded")}
          onError={() => setState("error")}
          className={cn("object-cover transition-opacity duration-700 ease-out", state === "loaded" ? "opacity-100" : "opacity-0", imgClassName)}
          style={{ objectPosition: media.focus }}
        />
      )}
      {state === "loading" && <div className="skeleton absolute inset-0" aria-hidden />}
      {credit && state === "loaded" && (
        <a
          href={media.credit.sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="absolute right-2 bottom-2 rounded-full bg-night/55 px-2 py-0.5 text-[10px] text-white/85 backdrop-blur-sm hover:bg-night/75"
        >
          Photo: {media.credit.author} · {media.credit.license}
        </a>
      )}
    </div>
  );
}
