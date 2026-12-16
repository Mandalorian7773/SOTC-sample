import { useId } from "react";
import type { StampMotif } from "@/domain/tour.schema";
import { cn } from "@/lib/cn";

/** Simple hand-drawn glyphs for the centre of a stamp (24×24 grid, stroke only). */
export const MOTIF_PATHS: Record<StampMotif, string> = {
  peak: "M2 20 9 7l3.2 5.4L14.5 9 22 20Z M7.2 10.4 9 12l1.6-1.2",
  dome: "M12 2v3M10.5 3.5h3M7 13a5 5 0 0 1 10 0M6 13h12M7.5 13v7M16.5 13v7M4 20h16M11 20v-3.5a1 1 0 0 1 2 0V20",
  tower: "M6 21V9l-1.5-1V4h3v2h2V4h5v2h2V4h3v4L18 9v12ZM10.5 21v-4a1.5 1.5 0 0 1 3 0v4M10 11h4",
  arch: "M2 18h20M4 18a8 8 0 0 1 16 0M7 18a5 5 0 0 1 10 0M12 10V6M8 11.2 6.5 8M16 11.2 17.5 8",
  wave: "M2 9c2.5-3 4.5-3 7 0s4.500 3 7 0 3.500-2.500 6-.5M2 15c2.5-3 4.500-3 7 0s4.500 3 7 0 3.500-2.500 6-.5",
  vine: "M12 3c0 3 1.500 4.500 4 5M12 3c-3 0-5 1-6 3M9 10.500a2 2 0 1 0 .01 0M15 10.500a2 2 0 1 0 .01 0M12 14.500a2 2 0 1 0 .01 0M12 18.800a2 2 0 1 0 .01 0",
  torii: "M3 6c6 1.500 12 1.500 18 0M5 10h14M7.500 7v14M16.500 7v14M12 7v3",
  sun: "M12 8a4 4 0 1 0 .01 0M12 2v3M12 19v3M2 12h3M19 12h3M4.900 4.900l2.100 2.100M17 17l2.100 2.100M4.900 19.100 7 17M17 7l2.100-2.100",
  plane: "M21 4 3 11l6 2.500M21 4l-7 17-5-7.500M21 4 9 13.500",
  star: "m12 3 2.700 5.600 6.100.800-4.500 4.300 1.100 6.100L12 16.900l-5.400 2.900 1.100-6.100L3.200 9.400l6.100-.800Z",
  leaf: "M5 19C5 9 11 4 20 4c0 9-5 15-15 15ZM5 19 14 10",
  gate: "M4 21V8l8-5 8 5v13M9 21v-6a3 3 0 0 1 6 0v6M4 11h16",
};

const INKS = ["#b3202a", "#2f3f7c", "#1f5a4a", "#6d3f80", "#8a4a22", "#0f5f73"];

function hash(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return h >>> 0;
}

interface StampProps {
  seed: string;
  label: string;
  caption: string;
  motif: StampMotif;
  earned?: boolean;
  size?: number;
  className?: string;
}

/**
 * A collectible passport stamp, drawn in SVG. Shape, ink colour and tilt are
 * derived from the seed, so every place gets a consistent, distinct stamp
 * without any per-destination artwork.
 */
export function Stamp({ seed, label, caption, motif, earned = true, size = 128, className }: StampProps) {
  const id = useId().replace(/:/g, "");
  const h = hash(seed);
  const ink = earned ? INKS[h % INKS.length] : "#a39d92";
  const tilt = earned ? ((h >> 4) % 17) - 8 : 0;
  const shape = (h >> 9) % 3;
  const text = label.toUpperCase();

  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      className={cn("shrink-0 select-none", className)}
      style={{ transform: `rotate(${tilt}deg)` }}
      role="img"
      aria-label={`${label} stamp${earned ? "" : " (not yet collected)"}`}
    >
      <defs>
        <filter id={`ink-${id}`} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={h % 97} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="1.6" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.92" />
          </feComponentTransfer>
        </filter>
        <path id={`top-${id}`} d="M 20 60 A 40 40 0 0 1 100 60" />
        <path id={`bot-${id}`} d="M 16.500 60 A 43.500 43.500 0 0 0 103.500 60" />
      </defs>
      <g filter={earned ? `url(#ink-${id})` : undefined} fill="none" stroke={ink} strokeLinecap="round" strokeLinejoin="round" opacity={earned ? 1 : 0.55}>
        {shape === 0 && (
          <>
            <circle cx="60" cy="60" r="55" strokeWidth="2.4" strokeDasharray={earned ? undefined : "3 4"} />
            <circle cx="60" cy="60" r="50.500" strokeWidth="0.8" />
            <circle cx="60" cy="60" r="29" strokeWidth="1" />
          </>
        )}
        {shape === 1 && (
          <>
            <path d="M60 4 108.500 32v56L60 116 11.500 88V32Z" strokeWidth="2.4" strokeDasharray={earned ? undefined : "3 4"} />
            <path d="M60 10 103.300 35v50L60 110 16.700 85V35Z" strokeWidth="0.8" />
            <circle cx="60" cy="60" r="29" strokeWidth="1" />
          </>
        )}
        {shape === 2 && (
          <>
            <circle cx="60" cy="60" r="55" strokeWidth="1" strokeDasharray="1.500 3.200" />
            <circle cx="60" cy="60" r="50.500" strokeWidth="2.400" strokeDasharray={earned ? undefined : "3 4"} />
            <circle cx="60" cy="60" r="29" strokeWidth="1" />
          </>
        )}
        <g transform="translate(42 40) scale(1.500)" strokeWidth="1.150">
          <path d={MOTIF_PATHS[motif]} />
        </g>
        <path d="M22 62.500l3-2.500 3 2.500M92 62.500l3-2.500 3 2.500" strokeWidth="1" />
      </g>
      <g fill={ink} opacity={earned ? 0.95 : 0.6} style={{ fontFamily: "var(--font-mono)" }} filter={earned ? `url(#ink-${id})` : undefined}>
        <text fontSize={text.length > 13 ? 8.200 : 9.600} fontWeight="700" letterSpacing={text.length > 13 ? 0.6 : 1.400}>
          <textPath href={`#top-${id}`} startOffset="50%" textAnchor="middle">
            {text}
          </textPath>
        </text>
        <text fontSize="6.400" fontWeight="500" letterSpacing="1.400">
          <textPath href={`#bot-${id}`} startOffset="50%" textAnchor="middle">
            {caption.toUpperCase()}
          </textPath>
        </text>
      </g>
    </svg>
  );
}
