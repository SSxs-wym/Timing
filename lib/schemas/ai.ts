import { z } from "zod";

import { goalCreateSchema } from "@/lib/schemas/goal";
import { resourceTypeSchema } from "@/lib/schemas/resource";
import { taskCreateSchema } from "@/lib/schemas/task";

export const aiTextPromptSchema = z.object({
  text: z.string().trim().min(1).max(2000),
});

export const aiGoalIdSchema = z.object({
  goalId: z.string().trim().min(1),
});

export const aiResourceRecommendationRequestSchema = z
  .object({
    goalId: z.string().trim().min(1).optional(),
    subject: z.string().trim().min(1).optional(),
  })
  .refine((value) => Boolean(value.goalId || value.subject), {
    message: "Goal or subject is required.",
    path: ["goalId"],
  });

export const aiTaskDraftSchema = z.object({
  draft: taskCreateSchema,
  rationale: z.string().trim().min(1).max(1000),
});

export const aiGoalDraftSchema = z.object({
  draft: goalCreateSchema,
  rationale: z.string().trim().min(1).max(1000),
});

export const aiGoalBreakdownSchema = z.object({
  stages: z.array(z.string().trim().min(1).max(200)).min(1).max(12),
  dailyTasks: z.array(z.string().trim().min(1).max(200)).min(1).max(30),
  rationale: z.string().trim().min(1).max(1000),
});

export const aiResourceRecommendationSchema = z.object({
  recommendations: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(180),
        type: resourceTypeSchema,
        subject: z.string().trim().min(1).max(120).nullable(),
        link: z.url().nullable(),
        reason: z.string().trim().min(1).max(500),
      }),
    )
    .min(1)
    .max(6),
});

export const aiDailySuggestionSchema = z.object({
  suggestionsForTomorrow: z.string().trim().min(1).max(2000),
});

export type AiTaskDraft = z.infer<typeof aiTaskDraftSchema>;
export type AiGoalDraft = z.infer<typeof aiGoalDraftSchema>;
export type AiGoalBreakdown = z.infer<typeof aiGoalBreakdownSchema>;
export type AiResourceRecommendation = z.infer<typeof aiResourceRecommendationSchema>;
export type AiDailySuggestion = z.infer<typeof aiDailySuggestionSchema>;
