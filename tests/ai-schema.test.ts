import { describe, expect, it } from "vitest";

import {
  aiGoalBreakdownSchema,
  aiGoalDraftSchema,
  aiResourceRecommendationSchema,
  aiTaskDraftSchema,
} from "@/lib/schemas/ai";

describe("ai schemas", () => {
  it("accepts a task draft that can be confirmed by the user later", () => {
    const parsed = aiTaskDraftSchema.parse({
      draft: {
        title: "Review calculus limits",
        description: "Focus on epsilon-delta examples.",
        type: "REVIEW",
        subject: "Calculus",
        courseId: null,
        deadline: null,
        estimatedMinutes: 45,
        priority: 2,
        urgency: 3,
        deferrable: true,
        status: "NOT_STARTED",
        tags: ["calculus", "review"],
      },
      rationale: "The sentence describes a review task.",
    });

    expect(parsed.draft.title).toBe("Review calculus limits");
  });

  it("accepts a goal draft", () => {
    const parsed = aiGoalDraftSchema.parse({
      draft: {
        name: "Prepare for CET-6",
        type: "EXAM",
        deadline: null,
        currentLevel: "Vocabulary is weak.",
        targetOutcome: "Pass CET-6 with a stable reading score.",
        dailyAvailableMinutes: 60,
        relatedSubjects: ["English"],
        weakAreas: ["Vocabulary", "Listening"],
        generatedStages: [],
        generatedDailyTasks: [],
        progress: 0,
      },
      rationale: "The input names an exam goal.",
    });

    expect(parsed.draft.type).toBe("EXAM");
  });

  it("accepts a goal breakdown draft", () => {
    const parsed = aiGoalBreakdownSchema.parse({
      stages: ["Build vocabulary foundation", "Practice timed reading"],
      dailyTasks: ["Review 30 words", "Complete one reading passage"],
      rationale: "The plan starts with weak areas.",
    });

    expect(parsed.dailyTasks).toHaveLength(2);
  });

  it("accepts resource recommendations without creating resources automatically", () => {
    const parsed = aiResourceRecommendationSchema.parse({
      recommendations: [
        {
          name: "Calculus practice set",
          type: "QUESTION_BANK",
          subject: "Calculus",
          link: null,
          reason: "Matches the weak area.",
        },
      ],
    });

    expect(parsed.recommendations[0].type).toBe("QUESTION_BANK");
  });
});
