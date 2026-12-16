import type { Tour } from "@/domain/tour.schema";
import { addDays } from "./format";

const pad = (n: number) => String(n).padStart(2, "0");
const ymd = (d: Date) => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}`;
const escape = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

/** Folds long lines at 75 octets as RFC 5545 asks. */
function fold(line: string): string {
  const out: string[] = [];
  let rest = line;
  while (rest.length > 74) {
    out.push(rest.slice(0, 74));
    rest = ` ${rest.slice(74)}`;
  }
  out.push(rest);
  return out.join("\r\n");
}

/**
 * Builds one all-day calendar event per tour day.
 */
export function buildTourCalendar(tour: Tour, startDate: string, tourUrl: string): string {
  const stamp = `${ymd(new Date())}T000000Z`;
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//SOTC Journey concept//Itinerary//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", `X-WR-CALNAME:${escape(tour.title)}`];
  for (const day of tour.days) {
    const start = addDays(startDate, day.dayNumber - 1);
    const end = addDays(startDate, day.dayNumber);
    const stops = day.stops.map((s, i) => `${i + 1}. ${s.title}`).join("\n");
    const description = `${day.story}\n\n${stops}\n\n${tourUrl}/day/${day.dayNumber}`;
    lines.push(
      "BEGIN:VEVENT",
      `UID:${tour.slug}-day-${day.dayNumber}@sotc-journey-concept`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${ymd(start)}`,
      `DTEND;VALUE=DATE:${ymd(end)}`,
      `SUMMARY:${escape(`Day ${day.dayNumber}: ${day.title}`)}`,
      `LOCATION:${escape(`${day.regionLabel}, ${tour.country}`)}`,
      `DESCRIPTION:${escape(description)}`,
      "TRANSP:TRANSPARENT",
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.map(fold).join("\r\n");
}

export function downloadTextFile(filename: string, content: string, mime: string) {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
