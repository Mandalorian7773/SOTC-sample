import type { Tour } from "@/domain/tour.schema";

export function tourUrl(slug: string): string {
  return `${window.location.origin}/tour/${slug}`;
}

/** Opens WhatsApp's own share sheet with a pre-filled message. Nothing is sent by this app. */
export function whatsappShareUrl(tour: Tour, url: string): string {
  const text = `${tour.title}: ${tour.durationDays} days across ${tour.destination}. Here's the day-by-day journey: ${url}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const el = document.createElement("textarea");
      el.value = text;
      el.setAttribute("readonly", "");
      el.style.position = "fixed";
      el.style.opacity = "0";
      document.body.appendChild(el);
      el.select();
      const ok = document.execCommand("copy");
      el.remove();
      return ok;
    } catch {
      return false;
    }
  }
}
