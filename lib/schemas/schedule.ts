import { z } from "zod";

import { planItemResponseSchema } from "@/lib/schemas/plan-item";
import { minutesFromTime, timeStringSchema } from "@/lib/schemas/time";

const dateStringSchema = z.iso.date();

export const scheduleModeSchema = z.enum(["preview", "commit"]);

export const scheduleDecisionActionSchema = z.enum([
  "scheduled",
  "split",
  "shortened",
  "postponed",
  "not_scheduled",
]);

export const scheduleRequestSchema = z.object({
  date: dateStringSchema.optional(),
  mode: scheduleModeSchema.default("preview"),
  replaceExistingGenerated: z.coerce.boolean().default(false),
});

export const scheduleRescheduleRequestSchema = z
  .object({
    date: dateStringSchema.optional(),
    availableFrom: timeStringSchema,
    availableUntil: timeStringSchema,
    mode: scheduleModeSchema.default("preview"),
  })
  .refine((value) => minutesFromTime(value.availableUntil) > minutesFromTime(value.availableFrom), {
    message: "Available end time must be later than start time.",
    path: ["availableUntil"],
  });

export const scheduleDecisionSchema = z.object({
  taskId: z.string(),
  taskTitle: z.string(),
  action: scheduleDecisionActionSchema,
  reason: z.string(),
});

export const scheduleSummarySchema = z.object({
  scheduledTaskCount: z.number().int().min(0),
  unscheduledTaskCount: z.number().int().min(0),
  totalPlannedMinutes: z.number().int().min(0),
  shortageMinutes: z.number().int().min(0),
});

export const scheduleResponseSchema = z.object({
  date: dateStringSchema,
  planItems: z.array(planItemResponseSchema),
  summary: scheduleSummarySchema,
  decisions: z.array(scheduleDecisionSchema),
});

export type ScheduleRequest = z.infer<typeof scheduleRequestSchema>;
export type ScheduleRescheduleRequest = z.infer<typeof scheduleRescheduleRequestSchema>;
export type ScheduleDecision = z.infer<typeof scheduleDecisionSchema>;
export type ScheduleResponse = z.infer<typeof scheduleResponseSchema>;
