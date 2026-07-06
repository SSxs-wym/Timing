import { describe, expect, it } from "vitest";

import { taskListResponseSchema } from "@/lib/schemas/task";

describe("taskListResponseSchema", () => {
  it("accepts the read-only task list response used by Module 1", () => {
    const parsed = taskListResponseSchema.parse({
      tasks: [
        {
          id: "task-advanced-math-homework",
          title: "Advanced Math Homework Part 1",
          description: "Finish the first half of this week's problem set.",
          type: "HOMEWORK",
          subject: "Advanced Mathematics",
          deadline: "2026-07-08T15:00:00.000Z",
          estimatedMinutes: 60,
          priority: 4,
          urgency: 4,
          deferrable: false,
          status: "NOT_STARTED",
          tags: ["homework", "math"],
          goalId: "goal-finals-review",
          resourceId: null,
          createdAt: "2026-07-06T00:00:00.000Z",
          updatedAt: "2026-07-06T00:00:00.000Z",
        },
      ],
    });

    expect(parsed.tasks).toHaveLength(1);
  });
});
