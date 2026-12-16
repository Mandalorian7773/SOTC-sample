import { cn } from "@/lib/cn";

/**
 * Concept wordmark. Deliberately typographic: it nods to SOTC's red without
 * reproducing the company's logo, since this is an independent prototype.
 */
export function Wordmark({ className, tone = "ink" }: { className?: string; tone?: "ink" | "light" }) {
  return (
    <span className={cn("inline-flex items-center gap-2 leading-none", className)}>
      <span className="grid size-6 place-items-center rounded-[7px] bg-brand text-white" aria-hidden>
        <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 18c3-9 6-12 8-12s2 4 0 6-2 6 0 6 5-3 8-12" />
        </svg>
      </span>
      <span className={cn("flex items-baseline gap-1.5", tone === "light" ? "text-white" : "text-ink")}>
        <span className="text-[13px] font-semibold tracking-[0.18em]">SOTC</span>
        <span className="font-display text-[19px] italic">Journey</span>
      </span>
    </span>
  );
}
