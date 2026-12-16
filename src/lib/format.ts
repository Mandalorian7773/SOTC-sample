import type { DayPeriod } from "@/domain/tour.schema";

/** 90 → "1½ hours", 45 → "45 minutes" */
export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} minutes`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (m === 0) return `${h} hour${h > 1 ? "s" : ""}`;
  if (m === 30) return `${h}½ hours`;
  return `${h} hr ${m} min`;
}

/** "09:30" → "9:30 am" */
export function formatClock(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, "0")} ${h >= 12 ? "pm" : "am"}`;
}

export const periodLabel: Record<DayPeriod, string> = { morning: "Morning", afternoon: "Afternoon", evening: "Evening" };

/** "03" */
export const pad2 = (n: number) => String(n).padStart(2, "0");

/** Adds whole days to a YYYY-MM-DD date without timezone drift. */
export function addDays(isoDate: string, days: number): Date {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days));
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(date);
}

const NUMBER_WORDS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];
/** "Seven" for 7; falls back to digits for larger numbers. */
export const numberWord = (n: number) => NUMBER_WORDS[n] ?? String(n);
