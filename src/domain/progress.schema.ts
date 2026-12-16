import { z } from "zod";

/** Everything the traveller does in the companion. Stored on the device only. */
export const MemorySchema = z.object({
  note: z.string().max(280).optional(),
  /** Downscaled JPEG data URL kept on this device only. */
  photo: z.string().startsWith("data:image/").optional(),
});

export const PreviewSchema = z.object({
  /** The demo "clock": which moment of the trip is being shown. */
  phase: z.enum(["before", "during", "after"]),
  dayNumber: z.number().int().positive(),
});

export const ProgressSchema = z.object({
  version: z.literal(3),
  visited: z.record(z.string(), z.boolean()),
  memories: z.record(z.string(), MemorySchema),
  tried: z.record(z.string(), z.boolean()),
  checklist: z.record(z.string(), z.boolean()),
  preview: PreviewSchema,
  /** First day of the trip (YYYY-MM-DD), used for the calendar export. */
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  readUpdates: z.array(z.string()),
  changeApplied: z.boolean(),
});

export type Memory = z.infer<typeof MemorySchema>;
export type Preview = z.infer<typeof PreviewSchema>;
export type Progress = z.infer<typeof ProgressSchema>;
