import {
  aiDailySuggestionSchema,
  aiGoalBreakdownSchema,
  aiGoalDraftSchema,
  aiResourceRecommendationSchema,
  aiTaskDraftSchema,
} from "@/lib/schemas/ai";
import { generateStructuredJson } from "@/lib/ai";

const taskDraftSchema = {
  type: "object",
  additionalProperties: false,
  required: ["draft", "rationale"],
  properties: {
    draft: {
      type: "object",
      additionalProperties: false,
      required: [
        "title",
        "description",
        "type",
        "subject",
        "courseId",
        "deadline",
        "estimatedMinutes",
        "priority",
        "urgency",
        "deferrable",
        "status",
        "tags",
      ],
      properties: {
        title: { type: "string" },
        description: { type: ["string", "null"] },
        type: {
          type: "string",
          enum: [
            "HOMEWORK",
            "REVIEW",
            "EXAM_PREPARATION",
            "ONLINE_COURSE",
            "PRACTICE",
            "READING",
            "GENERAL_TODO",
          ],
        },
        subject: { type: ["string", "null"] },
        courseId: { type: ["string", "null"] },
        deadline: { type: ["string", "null"] },
        estimatedMinutes: { type: ["number", "null"] },
        priority: { type: "number" },
        urgency: { type: "number" },
        deferrable: { type: "boolean" },
        status: { type: "string", enum: ["NOT_STARTED"] },
        tags: { type: "array", items: { type: "string" } },
      },
    },
    rationale: { type: "string" },
  },
};

const goalDraftSchema = {
  type: "object",
  additionalProperties: false,
  required: ["draft", "rationale"],
  properties: {
    draft: {
      type: "object",
      additionalProperties: false,
      required: [
        "name",
        "type",
        "deadline",
        "currentLevel",
        "targetOutcome",
        "dailyAvailableMinutes",
        "relatedSubjects",
        "weakAreas",
        "generatedStages",
        "generatedDailyTasks",
        "progress",
      ],
      properties: {
        name: { type: "string" },
        type: { type: "string", enum: ["EXAM", "COURSE", "SKILL", "PROJECT", "GENERAL"] },
        deadline: { type: ["string", "null"] },
        currentLevel: { type: ["string", "null"] },
        targetOutcome: { type: "string" },
        dailyAvailableMinutes: { type: ["number", "null"] },
        relatedSubjects: { type: "array", items: { type: "string" } },
        weakAreas: { type: "array", items: { type: "string" } },
        generatedStages: { type: "array", items: { type: "string" } },
        generatedDailyTasks: { type: "array", items: { type: "string" } },
        progress: { type: "number" },
      },
    },
    rationale: { type: "string" },
  },
};

const goalBreakdownSchema = {
  type: "object",
  additionalProperties: false,
  required: ["stages", "dailyTasks", "rationale"],
  properties: {
    stages: { type: "array", items: { type: "string" } },
    dailyTasks: { type: "array", items: { type: "string" } },
    rationale: { type: "string" },
  },
};

const resourceRecommendationSchema = {
  type: "object",
  additionalProperties: false,
  required: ["recommendations"],
  properties: {
    recommendations: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["name", "type", "subject", "link", "reason"],
        properties: {
          name: { type: "string" },
          type: {
            type: "string",
            enum: [
              "ONLINE_COURSE",
              "TEXTBOOK",
              "HANDOUT",
              "QUESTION_BANK",
              "PAST_PAPER",
              "VIDEO_PLAYLIST",
            ],
          },
          subject: { type: ["string", "null"] },
          link: { type: ["string", "null"] },
          reason: { type: "string" },
        },
      },
    },
  },
};

const dailySuggestionSchema = {
  type: "object",
  additionalProperties: false,
  required: ["suggestionsForTomorrow"],
  properties: {
    suggestionsForTomorrow: { type: "string" },
  },
};

export async function generateTaskDraft(text: string) {
  return generateStructuredJson({
    input: text,
    instructions:
      "Turn the user's study-related sentence into a conservative task draft. Do not create it. Use NOT_STARTED status. Use null when unsure.",
    schemaName: "task_draft",
    schema: taskDraftSchema,
    validator: aiTaskDraftSchema,
  });
}

export async function generateGoalDraft(text: string) {
  return generateStructuredJson({
    input: text,
    instructions:
      "Turn the user's study goal into a conservative goal draft. Do not overpromise. Use empty arrays for generated stages and daily tasks unless explicitly present.",
    schemaName: "goal_draft",
    schema: goalDraftSchema,
    validator: aiGoalDraftSchema,
  });
}

export async function generateGoalBreakdown(input: string) {
  return generateStructuredJson({
    input,
    instructions:
      "Break the study goal into concise stages and executable daily tasks. Return a draft only; the user must confirm before saving.",
    schemaName: "goal_breakdown",
    schema: goalBreakdownSchema,
    validator: aiGoalBreakdownSchema,
  });
}

export async function generateResourceRecommendations(input: string) {
  return generateStructuredJson({
    input,
    instructions:
      "Recommend study resources as candidates only. Do not claim live web search. Prefer resource types that fit the user's goal or subject.",
    schemaName: "resource_recommendations",
    schema: resourceRecommendationSchema,
    validator: aiResourceRecommendationSchema,
  });
}

export async function generateDailySuggestions(input: string) {
  return generateStructuredJson({
    input,
    instructions:
      "Write concise, practical study suggestions for tomorrow based on today's report data. The user remains in control.",
    schemaName: "daily_suggestion",
    schema: dailySuggestionSchema,
    validator: aiDailySuggestionSchema,
  });
}
