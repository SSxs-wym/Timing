import { describe, expect, it } from "vitest";

import {
  resourceCreateSchema,
  resourceListQuerySchema,
  resourceListResponseSchema,
  resourceUpdateSchema,
} from "@/lib/schemas/resource";

describe("resource schemas", () => {
  it("accepts a manually created resource linked to a goal", () => {
    const parsed = resourceCreateSchema.parse({
      name: "Advanced Math Question Bank",
      type: "QUESTION_BANK",
      subject: "Advanced Mathematics",
      goalId: "goal-finals-review",
      totalQuestions: 320,
      currentProgress: "42/320 questions",
      rating: "SUITABLE",
      includedInPlan: true,
    });

    expect(parsed.includedInPlan).toBe(true);
    expect(parsed.totalQuestions).toBe(320);
  });

  it("accepts progress-only resource updates", () => {
    const parsed = resourceUpdateSchema.parse({
      currentProgress: "80/320 questions",
    });

    expect(parsed.currentProgress).toBe("80/320 questions");
  });

  it("parses resource filters", () => {
    const parsed = resourceListQuerySchema.parse({
      type: "QUESTION_BANK",
      includedInPlan: "true",
    });

    expect(parsed.includedInPlan).toBe(true);
  });

  it("accepts serialized resource list responses with goal summaries", () => {
    const parsed = resourceListResponseSchema.parse({
      resources: [
        {
          id: "resource-math-question-bank",
          name: "Advanced Math Question Bank",
          type: "QUESTION_BANK",
          subject: "Advanced Mathematics",
          goalId: "goal-finals-review",
          link: null,
          totalDuration: null,
          totalPages: null,
          totalQuestions: 320,
          currentProgress: "42/320 questions",
          rating: "SUITABLE",
          includedInPlan: true,
          createdAt: "2026-07-06T00:00:00.000Z",
          updatedAt: "2026-07-06T00:00:00.000Z",
          goal: {
            id: "goal-finals-review",
            name: "Review advanced mathematics before finals",
          },
        },
      ],
    });

    expect(parsed.resources[0].goal?.name).toBe("Review advanced mathematics before finals");
  });
});
