import { z } from "zod";

import { timeRangeSchema, timeStringSchema } from "@/lib/schemas/time";

const nullableTimeRangeSchema = z
  .union([timeRangeSchema, z.literal(""), z.null()])
  .transform((value) => (value ? value : null))
  .optional();

export const preferenceUpdateSchema = z
  .object({
    wakeUpTime: timeStringSchema.optional(),
    sleepTime: timeStringSchema.optional(),
    napTime: nullableTimeRangeSchema,
    availableStudyTimeRanges: z.array(timeRangeSchema).min(1).optional(),
    preferredFocusMinutes: z.coerce.number().int().min(5).max(240).optional(),
    preferredBreakMinutes: z.coerce.number().int().min(1).max(120).optional(),
    dailyMaxStudyMinutes: z.coerce.number().int().min(30).max(960).optional(),
    difficultTasksAllowedAtNight: z.coerce.boolean().optional(),
    sleepReportReminderOffsetMins: z.coerce.number().int().min(0).max(180).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one preference field is required.",
  });

export const preferenceResponseSchema = z.object({
  id: z.string(),
  wakeUpTime: timeStringSchema,
  sleepTime: timeStringSchema,
  napTime: z.string().nullable(),
  availableStudyTimeRanges: z.array(timeRangeSchema),
  preferredFocusMinutes: z.number().int(),
  preferredBreakMinutes: z.number().int(),
  dailyMaxStudyMinutes: z.number().int(),
  difficultTasksAllowedAtNight: z.boolean(),
  sleepReportReminderOffsetMins: z.number().int(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const preferenceGetResponseSchema = z.object({
  preference: preferenceResponseSchema,
});

export type PreferenceUpdateInput = z.infer<typeof preferenceUpdateSchema>;
export type PreferenceResponse = z.infer<typeof preferenceResponseSchema>;
