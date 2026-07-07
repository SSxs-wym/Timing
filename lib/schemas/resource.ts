import { z } from "zod";

const optionalTextSchema = z
  .string()
  .trim()
  .transform((value) => (value.length > 0 ? value : null))
  .nullable()
  .optional();

const nullablePositiveIntSchema = z.preprocess(
  (value) => (value === "" || value === null ? null : value),
  z.coerce.number().int().positive().nullable().optional(),
);

const emptyStringToUndefined = (value: unknown) => (value === "" ? undefined : value);

export const resourceTypeSchema = z.enum([
  "ONLINE_COURSE",
  "TEXTBOOK",
  "HANDOUT",
  "QUESTION_BANK",
  "PAST_PAPER",
  "VIDEO_PLAYLIST",
]);

export const resourceRatingSchema = z.enum(["SUITABLE", "TOO_HARD", "TOO_EASY", "NOT_USEFUL"]);

const nullableRatingSchema = z
  .union([resourceRatingSchema, z.literal(""), z.null()])
  .transform((value) => (value ? value : null))
  .optional();

const resourceMutationShape = {
  name: z.string().trim().min(1).max(180),
  type: resourceTypeSchema.default("TEXTBOOK"),
  subject: optionalTextSchema,
  goalId: optionalTextSchema,
  link: optionalTextSchema,
  totalDuration: nullablePositiveIntSchema,
  totalPages: nullablePositiveIntSchema,
  totalQuestions: nullablePositiveIntSchema,
  currentProgress: z.string().trim().min(1).max(200).default("Not started"),
  rating: nullableRatingSchema,
  includedInPlan: z.coerce.boolean().default(false),
};

export const resourceCreateSchema = z.object(resourceMutationShape);

export const resourceUpdateSchema = z
  .object(resourceMutationShape)
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one resource field is required.",
  });

export const resourceListQuerySchema = z.object({
  type: z.preprocess(emptyStringToUndefined, resourceTypeSchema.optional()),
  goalId: z.preprocess(emptyStringToUndefined, z.string().trim().min(1).optional()),
  includedInPlan: z.preprocess(
    emptyStringToUndefined,
    z
      .enum(["true", "false"])
      .transform((value) => value === "true")
      .optional(),
  ),
});

export const resourceGoalSummarySchema = z.object({
  id: z.string(),
  name: z.string(),
});

export const resourceResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: resourceTypeSchema,
  subject: z.string().nullable(),
  goalId: z.string().nullable(),
  link: z.string().nullable(),
  totalDuration: z.number().int().positive().nullable(),
  totalPages: z.number().int().positive().nullable(),
  totalQuestions: z.number().int().positive().nullable(),
  currentProgress: z.string(),
  rating: resourceRatingSchema.nullable(),
  includedInPlan: z.boolean(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  goal: resourceGoalSummarySchema.nullable(),
});

export const resourceListResponseSchema = z.object({
  resources: z.array(resourceResponseSchema),
});

export type ResourceCreateInput = z.infer<typeof resourceCreateSchema>;
export type ResourceUpdateInput = z.infer<typeof resourceUpdateSchema>;
export type ResourceListQuery = z.infer<typeof resourceListQuerySchema>;
export type ResourceResponse = z.infer<typeof resourceResponseSchema>;
