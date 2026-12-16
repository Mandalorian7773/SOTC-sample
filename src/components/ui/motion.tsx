"use client";

import { motion, useMotionValue, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { useRef, type ReactNode } from "react";
import type { Media } from "@/domain/tour.schema";
import { cn } from "@/lib/cn";
import { Photo } from "./photo";

export const EASE = [0.16, 1, 0.3, 1] as const;

/** Headline whose words rise into place, one after another, when it scrolls into view. */
export function SplitText({ text, className, delay = 0, as = "span" }: { text: string; className?: string; delay?: number; as?: "span" | "h1" | "h2" | "p" }) {
  const words = text.split(" ");
  const Tag = motion[as];
  // The trigger sits on the visible parent: the words themselves start hidden behind their masks.
  return (
    <Tag className={className} aria-label={text} initial="hidden" whileInView="show" viewport={{ once: true }} variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06, delayChildren: delay } } }}>
      {words.map((word, i) => (
        <span key={`${word}-${i}`} aria-hidden className="inline-block overflow-hidden pb-[0.14em] align-bottom [margin-bottom:-0.14em]">
          <motion.span className="inline-block" variants={{ hidden: { y: "115%" }, show: { y: 0, transition: { duration: 1, ease: EASE } } }}>
            {word}
            {i < words.length - 1 && "\u00A0"}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.16, 1]);
  return (
    <motion.span style={{ opacity }} className="inline">
      {children}{" "}
    </motion.span>
  );
}

/** A statement that lights up word by word as the reader scrolls through it. */
export function ScrollWords({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.9", "end 0.45"] });
  const words = text.split(" ");
  return (
    <p ref={ref} className={className}>
      {words.map((word, i) => (
        <Word key={`${word}-${i}`} progress={scrollYProgress} range={[i / words.length, Math.min(1, (i + 2) / words.length)]}>
          {word}
        </Word>
      ))}
    </p>
  );
}

/** A photograph that is unveiled from behind a rising mask as it enters the screen. */
export function RevealPhoto({ media, sizes, className, eager }: { media: Media; sizes: string; className?: string; eager?: boolean }) {
  // The trigger is the unmasked frame, so a fully masked photo can still be detected.
  return (
    <motion.div className={cn("relative overflow-hidden bg-paper-2", className)} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.15 }}>
      <motion.div className="absolute inset-0" variants={{ hidden: { clipPath: "inset(100% 0% 0% 0%)" }, show: { clipPath: "inset(0% 0% 0% 0%)", transition: { duration: 1.2, ease: EASE } } }}>
        <motion.div className="absolute inset-0" variants={{ hidden: { scale: 1.25 }, show: { scale: 1, transition: { duration: 1.6, ease: EASE } } }}>
          <Photo media={media} sizes={sizes} eager={eager} className="absolute inset-0" />
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

/** Fades and lifts its children into view. */
export function Rise({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-8% 0px" }} transition={{ duration: 0.9, ease: EASE, delay }}>
      {children}
    </motion.div>
  );
}

/** Pulls its child gently towards the pointer. For the main buttons only. */
export function Magnetic({ children, className }: { children: ReactNode; className?: string }) {
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 16 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 16 });
  return (
    <motion.div
      className={cn("inline-block", className)}
      style={{ x, y }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * 0.28);
        y.set((e.clientY - r.top - r.height / 2) * 0.28);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

/** An endless, slow strip of words. */
export function Marquee({ items, className }: { items: string[]; className?: string }) {
  const row = [...items, ...items];
  return (
    <div className={cn("overflow-hidden", className)} aria-hidden>
      <div className="animate-marquee flex w-max">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0">
            {row.map((item, i) => (
              <span key={`${copy}-${i}`} className="flex items-center">
                <span className="px-[0.35em]">{item}</span>
                <span className="text-brand">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
