"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { BellRing, X } from "lucide-react";
import { useEffect } from "react";
import { Stamp } from "@/components/ui/stamp";
import { useTourUi, type Toast } from "./tour-context";

function ToastCard({ toast }: { toast: Toast }) {
  const { dismissToast } = useTourUi();
  useEffect(() => {
    const t = setTimeout(() => dismissToast(toast.id), 5000);
    return () => clearTimeout(t);
  }, [toast.id, dismissToast]);

  const body = (
    <div className="flex items-center gap-3.5">
      {toast.stamp ? (
        <motion.div initial={{ scale: 2.4, rotate: -24, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 380, damping: 17, delay: 0.12 }} className="rounded-full bg-paper p-1">
          <Stamp seed={toast.stamp.seed} label={toast.stamp.label} caption="collected" motif={toast.stamp.motif} size={56} />
        </motion.div>
      ) : (
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white/12">
          <BellRing className="size-5 text-brass-light" aria-hidden />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="text-[15.5px] leading-tight font-semibold">{toast.title}</p>
        {toast.body && <p className="mt-0.5 line-clamp-2 text-[14px] leading-snug text-white/75">{toast.body}</p>}
      </div>
    </div>
  );

  return (
    <motion.li layout initial={{ opacity: 0, y: -28, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -16, scale: 0.96 }} transition={{ type: "spring", stiffness: 420, damping: 32 }} className="pointer-events-auto relative w-full overflow-hidden rounded-2xl bg-night text-white shadow-float">
      {toast.href ? (
        <Link href={toast.href} onClick={() => dismissToast(toast.id)} className="block py-3.5 pr-12 pl-4">
          {body}
        </Link>
      ) : (
        <div className="py-3.5 pr-12 pl-4">{body}</div>
      )}
      <button type="button" onClick={() => dismissToast(toast.id)} aria-label="Dismiss" className="absolute top-1/2 right-2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-white/60 hover:bg-white/10 hover:text-white">
        <X className="size-4" />
      </button>
    </motion.li>
  );
}

/** Short messages slide in from the top, like a phone notification. */
export function Toaster() {
  const { toasts } = useTourUi();
  return (
    <div className="no-print pointer-events-none fixed inset-x-0 top-[calc(var(--nav-h)+8px)] z-[1300] flex justify-center px-3" aria-live="polite" role="status">
      <ul className="flex w-full max-w-sm flex-col gap-2">
        <AnimatePresence initial={false}>
          {toasts.map((t) => (
            <ToastCard key={t.id} toast={t} />
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}
