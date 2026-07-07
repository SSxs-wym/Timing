import { z } from "zod";

const optionalTextSchema = z
  .string()
  .trim()
  .transform((value) => (value.length > 0 ? value : null))
  .nullable()
  .optional();

const nullableDateTimeSchema = z
  .union([z.iso.datetime(), z.literal(""), z.null()])
  .transform((value) => (value ? value : null))
  .optional();

const nullablePositiveIntSchema = z.preprocess(
  (value) => (value === "" || value === null ? null : value),
  z.coerce.number().int().positive().max(1440).nullable().optional(),
);

const stringArrayInputSchema = z
  .union([
    z.array(z.string()),
    z
      .string()
      .transform((value) =>
        value
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      ),
  ])
  .default([]);

export const goalTypeSchema = z.enum(["EXAM", "COURSE", "SKILL", "PROJECT", "GENERAL"]);

const goalMutationShape = {
  name: z.string().trim().min(1).max(160),
  type: goalTypeSchema.default("GENERAL"),
  deadline: nullableDateTimeSchema,
  currentLevel: optionalTextSchema,
  targetOutcome: z.string().trim().min(1).max(500),
  dailyAvailableMinutes: nullablePositiveIntSchema,
  relatedSubjects: stringArrayInputSchema,
  weakAreas: stringArrayInputSchema,
  generatedStages: stringArrayInputSchema,
  generatedDailyTasks: stringArrayInputSchema,
  progress: z.coerce.number().int().min(0).max(100).default(0),
};

export const goalCreateSchema = z.object(goalMutationShape);

export const goalUpdateSchema = z
  .object(goalMutationShape)
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one goal field is required.",
  });

export const goalResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: goalTypeSchema,
  deadline: z.iso.datetime().nullable(),
  currentLevel: z.string().nullable(),
  targetOutcome: z.string(),
  dailyAvailableMinutes: z.number().int().positive().nullable(),
  relatedSubjects: z.array(z.string()),
  weakAreas: z.array(z.string()),
  generatedStages: z.array(z.string()),
  generatedDailyTasks: z.array(z.string()),
  progress: z.number().int().min(0).max(100),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  resourceCount: z.number().int().min(0),
  taskCount: z.number().int().min(0),
});

export const goalListResponseSchema = z.object({
  goals: z.array(goalResponseSchema),
});

export type GoalCreateInput = z.infer<typeof goalCreateSchema>;
export type GoalUpdateInput = z.infer<typeof goalUpdateSchema>;
export type GoalResponse = z.infer<typeof goalResponseSchema>;
