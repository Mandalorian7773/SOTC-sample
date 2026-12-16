"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useState } from "react";

/**
 * A soft circle that follows the mouse and names what a click will do
 * ("Open", "View") over anything marked with `data-cursor`. Mouse only.
 */
export function Cursor() {
  const x = useMotionValue(-200);
  const y = useMotionValue(-200);
  const sx = useSpring(x, { stiffness: 420, damping: 34, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 420, damping: 34, mass: 0.4 });
  const [label, setLabel] = useState<string | null>(null);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const target = (e.target as Element | null)?.closest?.("[data-cursor]");
      setLabel(target ? target.getAttribute("data-cursor") : null);
    };
    const leave = () => setLabel(null);
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
    };
  }, [x, y]);

  return (
    <motion.div aria-hidden className="no-print pointer-events-none fixed top-0 left-0 z-[3000] hidden md:block" style={{ x: sx, y: sy }}>
      <motion.div
        className="grid size-24 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-brand text-[13px] font-semibold tracking-wide text-white"
        initial={false}
        animate={{ scale: label ? 1 : 0, opacity: label ? 1 : 0 }}
        transition={{ type: "spring", stiffness: 380, damping: 26 }}
      >
        {label}
      </motion.div>
    </motion.div>
  );
}
