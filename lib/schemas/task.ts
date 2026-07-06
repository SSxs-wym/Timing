import { z } from "zod";

export const taskTypeSchema = z.enum([
  "HOMEWORK",
  "REVIEW",
  "EXAM_PREPARATION",
  "ONLINE_COURSE",
  "PRACTICE",
  "READING",
  "GENERAL_TODO",
]);

export const taskStatusSchema = z.enum([
  "NOT_STARTED",
  "IN_PROGRESS",
  "COMPLETED",
  "PARTIALLY_COMPLETED",
  "NOT_COMPLETED",
  "POSTPONED",
]);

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

const emptyStringToUndefined = (value: unknown) => (value === "" ? undefined : value);

export const taskSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().nullable(),
  type: taskTypeSchema,
  subject: z.string().nullable(),
  deadline: z.iso.datetime().nullable(),
  estimatedMinutes: z.number().int().positive().nullable(),
  priority: z.number().int().min(1).max(5),
  urgency: z.number().int().min(1).max(5),
  deferrable: z.boolean(),
  status: taskStatusSchema,
  tags: z.array(z.string()),
  goalId: z.string().nullable(),
  courseId: z.string().nullable(),
  resourceId: z.string().nullable(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const taskListResponseSchema = z.object({
  tasks: z.array(taskSchema),
});

export const taskCreateSchema = z.object({
  title: z.string().trim().min(1).max(120),
  description: optionalTextSchema,
  type: taskTypeSchema.default("GENERAL_TODO"),
  subject: optionalTextSchema,
  courseId: optionalTextSchema,
  deadline: nullableDateTimeSchema,
  estimatedMinutes: nullablePositiveIntSchema,
  priority: z.coerce.number().int().min(1).max(5).default(3),
  urgency: z.coerce.number().int().min(1).max(5).default(3),
  deferrable: z.coerce.boolean().default(true),
  status: taskStatusSchema.default("NOT_STARTED"),
  tags: z
    .union([
      z.array(z.string()),
      z
        .string()
        .transform((value) =>
          value
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean),
        ),
    ])
    .default([]),
});

export const taskUpdateSchema = taskCreateSchema.partial().refine((value) => Object.keys(value).length > 0, {
  message: "At least one task field is required.",
});

export const taskListSortSchema = z.enum([
  "deadline",
  "priority",
  "urgency",
  "createdAt",
  "estimatedMinutes",
]);

export const taskListQuerySchema = z.object({
  status: z.preprocess(emptyStringToUndefined, taskStatusSchema.optional()),
  type: z.preprocess(emptyStringToUndefined, taskTypeSchema.optional()),
  subject: z.preprocess(emptyStringToUndefined, z.string().trim().min(1).optional()),
  courseId: z.preprocess(emptyStringToUndefined, z.string().trim().min(1).optional()),
  deferrable: z.preprocess(
    emptyStringToUndefined,
    z
      .enum(["true", "false"])
      .transform((value) => value === "true")
      .optional(),
  ),
  q: z.preprocess(emptyStringToUndefined, z.string().trim().min(1).optional()),
  sort: z.preprocess(emptyStringToUndefined, taskListSortSchema.default("deadline")),
  order: z.preprocess(emptyStringToUndefined, z.enum(["asc", "desc"]).default("asc")),
});

export type TaskListItem = z.infer<typeof taskSchema>;
export type TaskListResponse = z.infer<typeof taskListResponseSchema>;
export type TaskCreateInput = z.infer<typeof taskCreateSchema>;
export type TaskUpdateInput = z.infer<typeof taskUpdateSchema>;
export type TaskListQuery = z.infer<typeof taskListQuerySchema>;
