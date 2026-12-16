import { z } from "zod";

/**
 * The tour document. Every screen renders from this one shape, so adding a
 * destination means adding a document, never a component.
 */

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "must be a kebab-case slug");

export const CoordinatesSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});

export const MediaSchema = z.object({
  id: z.string().min(1),
  src: z.url(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  alt: z.string().min(1),
  /** CSS object-position, to keep the subject in frame when cropped. */
  focus: z.string().optional(),
  credit: z.object({
    author: z.string().min(1),
    license: z.string().min(1),
    licenseUrl: z.url().optional(),
    sourceUrl: z.url(),
  }),
});

export const DayPeriodSchema = z.enum(["morning", "afternoon", "evening"]);
export const StampMotifSchema = z.enum(["peak", "dome", "tower", "arch", "wave", "vine", "torii", "sun", "plane", "star", "leaf", "gate"]);

export const StopSchema = z.object({
  id: slug,
  title: z.string().min(1),
  /** Name in the local script, shown as a small cultural detail. */
  localName: z.string().optional(),
  period: DayPeriodSchema,
  /** Suggested 24h start time. Always shown as "around". */
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional(),
  /** Rough length of the visit in minutes. Always shown as "about". */
  minutes: z.number().int().positive().max(720).optional(),
  summary: z.string().min(1).max(140),
  about: z.string().min(1),
  highlights: z.array(z.string().min(1)).min(1).max(4),
  tips: z.array(z.string().min(1)).max(3).default([]),
  location: z.object({ label: z.string().min(1), coordinates: CoordinatesSchema }).optional(),
  images: z.array(MediaSchema).min(1),
  /** Places with a stamp can be collected in the travel passport. */
  stamp: z.object({ label: z.string().min(1).max(18), motif: StampMotifSchema }).optional(),
});

/** A note about an included meal, or `null` when the meal is not part of the day. */
const MealSchema = z.string().min(1).nullable();

export const DaySchema = z.object({
  dayNumber: z.number().int().positive(),
  title: z.string().min(1),
  kicker: z.string().min(1),
  regionLabel: z.string().min(1),
  story: z.string().min(1),
  cover: MediaSchema,
  stops: z.array(StopSchema).min(1),
  meals: z.object({ breakfast: MealSchema, lunch: MealSchema, dinner: MealSchema }),
  /** Town where the group sleeps tonight. Hotel names are never invented. */
  stay: z.string().optional(),
  meetingPoint: z.object({ label: z.string().min(1), time: z.string().optional() }).optional(),
  remember: z.array(z.string()).default([]),
});

/** A scripted change used to show how an itinerary update reaches a traveller. */
export const ItineraryChangeSchema = z.object({
  dayNumber: z.number().int().positive(),
  headline: z.string().min(1),
  /** New order of stop ids for the day. */
  order: z.array(slug).min(1),
  retime: z.record(slug, z.object({ period: DayPeriodSchema, time: z.string().optional() })).default({}),
});

export const TourSchema = z
  .object({
    slug,
    title: z.string().min(1),
    shortTitle: z.string().min(1),
    tagline: z.string().min(1),
    destination: z.string().min(1),
    country: z.string().min(1),
    /** BCP 47 tag of the local language, for correct rendering of local names. */
    localLanguage: z.string().optional(),
    durationDays: z.number().int().positive(),
    nights: z.number().int().min(0),
    disclaimer: z.string().min(1),
    cover: MediaSchema,
    overview: z.string().min(1),
    map: z.object({ center: CoordinatesSchema, zoom: z.number().min(1).max(18) }),
    days: z.array(DaySchema).min(1),
    facts: z.array(z.object({ id: slug, label: z.string(), value: z.string(), icon: z.enum(["clock", "coins", "plug", "languages", "phone", "thermometer"]) })),
    phrases: z.array(z.object({ meaning: z.string(), phrase: z.string(), local: z.string().optional() })).default([]),
    checklist: z.array(z.object({ id: slug, label: z.string().min(1) })).min(1),
    contacts: z.array(z.object({ id: slug, label: z.string().min(1), note: z.string().min(1), phone: z.string().optional() })),
    thingsToTry: z.array(z.object({ id: slug, title: z.string().min(1), description: z.string().min(1) })).default([]),
    demoChange: ItineraryChangeSchema.optional(),
  })
  .superRefine((tour, ctx) => {
    if (tour.days.length !== tour.durationDays) {
      ctx.addIssue({ code: "custom", message: `durationDays (${tour.durationDays}) does not match days (${tour.days.length})`, path: ["durationDays"] });
    }
    const seen = new Set<string>();
    tour.days.forEach((day, di) => {
      if (day.dayNumber !== di + 1) ctx.addIssue({ code: "custom", message: `day at index ${di} must have dayNumber ${di + 1}`, path: ["days", di, "dayNumber"] });
      day.stops.forEach((stop, si) => {
        if (seen.has(stop.id)) ctx.addIssue({ code: "custom", message: `duplicate stop id "${stop.id}"`, path: ["days", di, "stops", si, "id"] });
        seen.add(stop.id);
      });
    });
    if (tour.demoChange) {
      const day = tour.days[tour.demoChange.dayNumber - 1];
      const ids = day ? day.stops.map((s) => s.id).sort().join("|") : "";
      if (!day || [...tour.demoChange.order].sort().join("|") !== ids) {
        ctx.addIssue({ code: "custom", message: "demoChange.order must list exactly that day's stops", path: ["demoChange", "order"] });
      }
    }
  });

export type Coordinates = z.infer<typeof CoordinatesSchema>;
export type Media = z.infer<typeof MediaSchema>;
export type DayPeriod = z.infer<typeof DayPeriodSchema>;
export type StampMotif = z.infer<typeof StampMotifSchema>;
export type Stop = z.infer<typeof StopSchema>;
export type TourDay = z.infer<typeof DaySchema>;
export type ItineraryChange = z.infer<typeof ItineraryChangeSchema>;
export type Tour = z.infer<typeof TourSchema>;
/** What authors write: defaults are optional on the way in. */
export type TourInput = z.input<typeof TourSchema>;
export type DayInput = z.input<typeof DaySchema>;
export type MediaInput = z.input<typeof MediaSchema>;

/** A light listing shape for catalogue views. */
export interface TourSummary {
  slug: string;
  title: string;
  shortTitle: string;
  destination: string;
  country: string;
  durationDays: number;
  stopCount: number;
  cover: Media;
}
