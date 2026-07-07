import { z } from "zod";

import { taskStatusSchema } from "@/lib/schemas/task";

const dateStringSchema = z.iso.date();

const nullableIdSchema = z
  .string()
  .trim()
  .transform((value) => (value.length > 0 ? value : null))
  .nullable()
  .optional();

const nullableTextSchema = z
  .string()
  .trim()
  .transform((value) => (value.length > 0 ? value : null))
  .nullable()
  .optional();

export const focusModeSchema = z.enum(["FOCUS_TIMER", "POMODORO"]);

export const focusRecordCreateSchema = z
  .object({
    taskId: nullableIdSchema,
    startTime: z.iso.datetime(),
    endTime: z.iso.datetime(),
    durationMinutes: z.coerce.number().int().positive().max(1440),
    mode: focusModeSchema,
    completionNote: nullableTextSchema,
  })
  .refine((value) => new Date(value.endTime) > new Date(value.startTime), {
    message: "End time must be later than start time.",
    path: ["endTime"],
  });

export const focusRecordQuerySchema = z
  .object({
    date: dateStringSchema.optional(),
    from: dateStringSchema.optional(),
    to: dateStringSchema.optional(),
  })
  .transform((value) => {
    const today = new Date().toISOString().slice(0, 10);
    const from = value.from ?? value.date ?? today;
    const to = value.to ?? value.date ?? from;

    return { from, to };
  })
  .refine((value) => value.to >= value.from, {
    message: "Range end must be on or after range start.",
    path: ["to"],
  });

export const focusRecordTaskSummarySchema = z.object({
  id: z.string(),
  title: z.string(),
  subject: z.string().nullable(),
  status: taskStatusSchema,
});

export const focusRecordResponseSchema = z.object({
  id: z.string(),
  taskId: z.string().nullable(),
  startTime: z.iso.datetime(),
  endTime: z.iso.datetime(),
  durationMinutes: z.number().int().positive(),
  mode: focusModeSchema,
  completionNote: z.string().nullable(),
  createdAt: z.iso.datetime(),
  task: focusRecordTaskSummarySchema.nullable(),
});

export const focusSummarySchema = z.object({
  totalMinutes: z.number().int().min(0),
  sessionCount: z.number().int().min(0),
  focusTimerCount: z.number().int().min(0),
  pomodoroCount: z.number().int().min(0),
  boundTaskCount: z.number().int().min(0),
});

export const focusRecordListResponseSchema = z.object({
  focusRecords: z.array(focusRecordResponseSchema),
  summary: focusSummarySchema,
});

export type FocusRecordCreateInput = z.infer<typeof focusRecordCreateSchema>;
export type FocusRecordRangeQuery = z.infer<typeof focusRecordQuerySchema>;
export type FocusRecordResponse = z.infer<typeof focusRecordResponseSchema>;
export type FocusSummary = z.infer<typeof focusSummarySchema>;
