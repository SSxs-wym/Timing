import { z } from "zod";

import { taskStatusSchema } from "@/lib/schemas/task";
import { minutesFromTime, timeStringSchema } from "@/lib/schemas/time";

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

const nullablePositiveIntSchema = z.preprocess(
  (value) => (value === "" || value === null ? null : value),
  z.coerce.number().int().positive().max(1440).nullable().optional(),
);

const planItemScheduleShape = {
  date: dateStringSchema,
  startTime: timeStringSchema,
  endTime: timeStringSchema,
};

const planItemMutationShape = {
  title: z.string().trim().min(1).max(160),
  ...planItemScheduleShape,
  taskId: nullableIdSchema,
  courseId: nullableIdSchema,
  goalId: nullableIdSchema,
  resourceId: nullableIdSchema,
  plannedMinutes: z.coerce.number().int().positive().max(1440).optional(),
  actualMinutes: nullablePositiveIntSchema,
  completionStatus: taskStatusSchema.default("NOT_STARTED"),
  aiGenerated: z.coerce.boolean().default(false),
  userNote: nullableTextSchema,
};

export const planItemCreateSchema = z.object(planItemMutationShape).refine(
  (value) => minutesFromTime(value.endTime) > minutesFromTime(value.startTime),
  {
    message: "End time must be later than start time.",
    path: ["endTime"],
  },
);

export const planItemUpdateSchema = z
  .object(planItemMutationShape)
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one plan item field is required.",
  })
  .refine(
    (value) => {
      const scheduleValues = [value.date, value.startTime, value.endTime];
      const providedCount = scheduleValues.filter(Boolean).length;

      return providedCount === 0 || providedCount === scheduleValues.length;
    },
    {
      message: "Date, start time, and end time are required together.",
      path: ["startTime"],
    },
  )
  .refine(
    (value) => {
      if (!value.date || !value.startTime || !value.endTime) {
        return true;
      }

      return minutesFromTime(value.endTime) > minutesFromTime(value.startTime);
    },
    {
      message: "End time must be later than start time.",
      path: ["endTime"],
    },
  );

export const planItemRangeQuerySchema = z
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

export const planItemTaskSummarySchema = z.object({
  id: z.string(),
  title: z.string(),
  subject: z.string().nullable(),
  status: taskStatusSchema,
});

export const planItemCourseSummarySchema = z.object({
  id: z.string(),
  name: z.string(),
  dayOfWeek: z.number().int().min(1).max(7),
  startTime: timeStringSchema,
  endTime: timeStringSchema,
  isProtected: z.boolean(),
});

export const planItemResponseSchema = z.object({
  id: z.string(),
  title: z.string(),
  startTime: z.iso.datetime(),
  endTime: z.iso.datetime(),
  taskId: z.string().nullable(),
  courseId: z.string().nullable(),
  goalId: z.string().nullable(),
  resourceId: z.string().nullable(),
  plannedMinutes: z.number().int().positive(),
  actualMinutes: z.number().int().positive().nullable(),
  completionStatus: taskStatusSchema,
  aiGenerated: z.boolean(),
  userNote: z.string().nullable(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  task: planItemTaskSummarySchema.nullable(),
  course: planItemCourseSummarySchema.nullable(),
});

export const planItemListResponseSchema = z.object({
  planItems: z.array(planItemResponseSchema),
});

export type PlanItemCreateInput = z.infer<typeof planItemCreateSchema>;
export type PlanItemUpdateInput = z.infer<typeof planItemUpdateSchema>;
export type PlanItemRangeQuery = z.infer<typeof planItemRangeQuerySchema>;
export type PlanItemResponse = z.infer<typeof planItemResponseSchema>;
