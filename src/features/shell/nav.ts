import { BookOpen, Home, Info, Map as MapIcon, Stamp, type LucideIcon } from "lucide-react";

export type SectionId = "home" | "days" | "map" | "passport" | "trip";

export interface NavItem {
  id: SectionId;
  label: string;
  icon: LucideIcon;
  href: string;
}

export function buildNav(slug: string, currentDay: number): NavItem[] {
  const base = `/tour/${slug}`;
  return [
    { id: "home", label: "Home", icon: Home, href: base },
    { id: "days", label: "Days", icon: BookOpen, href: `${base}/day/${currentDay}` },
    { id: "map", label: "Map", icon: MapIcon, href: `${base}/map` },
    { id: "passport", label: "Passport", icon: Stamp, href: `${base}/passport` },
    { id: "trip", label: "Trip info", icon: Info, href: `${base}/trip` },
  ];
}

export function sectionOf(pathname: string, slug: string): SectionId {
  const rest = pathname.replace(`/tour/${slug}`, "");
  if (rest.startsWith("/map")) return "map";
  if (rest.startsWith("/day")) return "days";
  if (rest.startsWith("/passport")) return "passport";
  if (rest.startsWith("/trip")) return "trip";
  return "home";
}

/** Sections that open with a dark, full-screen header the top bar floats over. */
export const HERO_SECTIONS: SectionId[] = ["home", "days", "passport"];
