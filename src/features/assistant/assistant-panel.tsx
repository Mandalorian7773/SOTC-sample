"use client";

import { useRouter, usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUp, ExternalLink } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Sheet } from "@/components/ui/sheet";
import { useTour, useTourUi } from "@/features/shell/tour-context";
import { SUGGESTED_PROMPTS, answer, type AssistantAction, type AssistantReply } from "./engine";

interface Message {
  id: number;
  role: "user" | "assistant";
  text: string;
  reply?: AssistantReply;
}

export function AssistantPanel() {
  const { tour, progress } = useTour();
  const { panel, closePanel, openStop } = useTourUi();
  const router = useRouter();
  const pathname = usePathname();
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [thinking, setThinking] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const seq = useRef(0);

  const routeDay = pathname.match(/\/day\/(\d+)/)?.[1];
  const focusDay = routeDay ? Number(routeDay) : progress.preview.dayNumber;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, thinking]);

  function ask(text: string) {
    const query = text.trim();
    if (!query || thinking) return;
    setDraft("");
    setMessages((m) => [...m, { id: ++seq.current, role: "user", text: query }]);
    setThinking(true);
    // A short pause so the reply reads as a response; the answer itself is computed instantly on the device.
    window.setTimeout(() => {
      const reply = answer(query, { tour, progress, focusDay });
      setMessages((m) => [...m, { id: ++seq.current, role: "assistant", text: reply.text, reply }]);
      setThinking(false);
    }, 380);
  }

  function run(action: AssistantAction) {
    if (action.type === "stop") openStop(action.stopId);
    else if (action.type === "link") {
      closePanel();
      router.push(action.href);
    }
  }

  return (
    <Sheet open={panel === "assistant"} onClose={closePanel} title="Ask">
      <div className="flex min-h-full flex-col">
        <p className="border-b border-line bg-paper-2/50 px-5 py-3 text-[13.5px] leading-snug text-muted">
          Demo helper. It answers from your itinerary and has no live information.
        </p>

        <div className="flex-1 space-y-4 px-5 py-5" aria-live="polite">
          {messages.length === 0 && (
            <div>
              <p className="font-display text-[34px] leading-[1.05]">How can I help?</p>
              <p className="mt-2 text-[16px] text-muted">Ask about today, a place on your trip, or your meals. Or tap a question below.</p>
            </div>
          )}
          {messages.map((m) =>
            m.role === "user" ? (
              <motion.div key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex justify-end">
                <p className="max-w-[85%] rounded-[20px] rounded-br-md bg-ink px-4 py-2.5 text-[16px] text-white">{m.text}</p>
              </motion.div>
            ) : (
              <motion.div key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="max-w-[94%]">
                <div className="rounded-[20px] rounded-bl-md border border-line bg-card px-4 py-3">
                  <p className="text-[16px] leading-relaxed">{m.text}</p>
                  {m.reply?.bullets && (
                    <ul className="mt-2 space-y-1.5">
                      {m.reply.bullets.map((b) => (
                        <li key={b} className="flex gap-2 text-[15px] leading-snug text-ink-2">
                          <span className="mt-[7px] size-1 shrink-0 rounded-full bg-brand" aria-hidden />
                          {b}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                {m.reply?.actions && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {m.reply.actions.map((a) =>
                      a.type === "external" ? (
                        <a key={a.label} href={a.url} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center gap-1.5 rounded-full bg-ink px-4 text-[14.5px] font-semibold text-white hover:bg-night-2">
                          <ExternalLink className="size-3.5" aria-hidden />
                          {a.label}
                        </a>
                      ) : (
                        <button key={a.label} type="button" onClick={() => run(a)} className="inline-flex h-11 items-center rounded-full border border-line-strong px-4 text-[14.5px] font-semibold hover:bg-paper-2">
                          {a.label}
                        </button>
                      ),
                    )}
                  </div>
                )}
              </motion.div>
            ),
          )}
          <AnimatePresence>
            {thinking && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex w-fit gap-1 rounded-full border border-line bg-card px-4 py-3" aria-label="Looking through your itinerary">
                {[0, 1, 2].map((i) => (
                  <motion.span key={i} className="size-1.5 rounded-full bg-muted" animate={{ y: [0, -4, 0] }} transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.12 }} />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="sticky bottom-0 border-t border-line bg-card/95 px-4 pt-3 pb-4 backdrop-blur">
          <div className="no-scrollbar -mx-4 mb-3 flex gap-1.5 overflow-x-auto px-4">
            {SUGGESTED_PROMPTS.map((p) => (
              <button key={p} type="button" onClick={() => ask(p)} className="h-10 shrink-0 rounded-full border border-line-strong px-4 text-[14.5px] font-medium whitespace-nowrap transition hover:bg-paper-2">
                {p}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(draft);
            }}
            className="flex items-center gap-2 rounded-full border border-line-strong bg-paper/70 py-1 pr-1 pl-4 focus-within:border-ink/50"
          >
            <label htmlFor="assistant-input" className="sr-only">
              Ask about your trip
            </label>
            <input id="assistant-input" value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={200} placeholder="Type your question…" autoComplete="off" className="h-11 min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted/70" />
            <button type="submit" disabled={!draft.trim() || thinking} aria-label="Send" className="grid size-10 shrink-0 place-items-center rounded-full bg-brand text-white transition hover:bg-brand-deep disabled:opacity-30">
              <ArrowUp className="size-[18px]" />
            </button>
          </form>
        </div>
        <div ref={endRef} />
      </div>
    </Sheet>
  );
}
