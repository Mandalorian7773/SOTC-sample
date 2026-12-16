"use client";

import { animate } from "motion/react";
import { useEffect, useRef } from "react";

/**
 * Opening curtain. On the first page of a visit it counts to 100 and lifts;
 * on later full page loads it simply fades, so nobody waits twice.
 */
export function Curtain() {
  const panel = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seen = true;
    try {
      seen = window.sessionStorage.getItem("journey-curtain") === "1";
      window.sessionStorage.setItem("journey-curtain", "1");
    } catch {
      /* storage unavailable: skip the long version */
    }
    if (seen || reduce) {
      const fade = animate(el, { opacity: 0 }, { duration: 0.3 });
      fade.then(() => (el.style.display = "none"));
      return () => fade.stop();
    }
    const count = animate(0, 100, {
      duration: 1.1,
      ease: [0.3, 0, 0.2, 1],
      onUpdate: (v) => {
        if (counter.current) counter.current.textContent = String(Math.round(v)).padStart(3, "0");
      },
    });
    const lift = animate(el, { y: "-100%" }, { duration: 0.9, ease: [0.76, 0, 0.24, 1], delay: 1.15 });
    lift.then(() => (el.style.display = "none"));
    return () => {
      count.stop();
      lift.stop();
    };
  }, []);

  return (
    <div ref={panel} aria-hidden className="curtain no-print pointer-events-none fixed inset-0 z-[4000] flex items-end justify-between bg-night p-6 text-white md:p-10">
      <span className="font-display text-[22px] italic">Journey</span>
      <span ref={counter} className="font-display text-[22vw] leading-[0.8] font-light md:text-[12vw]" style={{ fontVariantNumeric: "tabular-nums" }}>
        000
      </span>
    </div>
  );
}
