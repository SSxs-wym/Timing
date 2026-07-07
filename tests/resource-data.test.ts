import { describe, expect, it } from "vitest";

import { buildResourceWhere, serializeResource, toResourceMutationData } from "@/lib/resources";

describe("resource data helpers", () => {
  it("serializes resource responses with goal summaries", () => {
    const serialized = serializeResource({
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
      createdAt: new Date("2026-07-06T00:00:00.000Z"),
      updatedAt: new Date("2026-07-06T00:00:00.000Z"),
      goal: {
        id: "goal-finals-review",
        name: "Review advanced mathematics before finals",
      },
    });

    expect(serialized.totalQuestions).toBe(320);
    expect(serialized.goal?.id).toBe("goal-finals-review");
  });

  it("converts resource create input into Prisma data", () => {
    const data = toResourceMutationData({
      name: "Linear Algebra Notes",
      type: "HANDOUT",
      subject: "Linear Algebra",
      goalId: null,
      link: "",
      totalPages: 48,
      currentProgress: "12/48 pages",
      rating: null,
      includedInPlan: false,
    });

    expect(data.link).toBeNull();
    expect(data.totalPages).toBe(48);
  });

  it("builds resource filters", () => {
    const where = buildResourceWhere({
      type: "QUESTION_BANK",
      goalId: "goal-finals-review",
      includedInPlan: true,
    });

    expect(where).toEqual({
      type: "QUESTION_BANK",
      goalId: "goal-finals-review",
      includedInPlan: true,
    });
  });
});
