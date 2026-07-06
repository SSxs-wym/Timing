import { describe, expect, it } from "vitest";

import {
  taskCreateSchema,
  taskListQuerySchema,
  taskListResponseSchema,
  taskUpdateSchema,
} from "@/lib/schemas/task";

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
          courseId: null,
          resourceId: null,
          createdAt: "2026-07-06T00:00:00.000Z",
          updatedAt: "2026-07-06T00:00:00.000Z",
        },
      ],
    });

    expect(parsed.tasks).toHaveLength(1);
  });

  it("accepts the create input required by the task pool", () => {
    const parsed = taskCreateSchema.parse({
      title: "Read database chapter",
      description: "Take notes on indexes.",
      type: "READING",
      subject: "Database Systems",
      courseId: "course-database",
      deadline: "2026-07-12T10:00:00.000Z",
      estimatedMinutes: 45,
      priority: 3,
      urgency: 2,
      deferrable: true,
      status: "NOT_STARTED",
      tags: ["reading", "database"],
    });

    expect(parsed.title).toBe("Read database chapter");
  });

  it("accepts partial updates including status changes", () => {
    const parsed = taskUpdateSchema.parse({
      status: "COMPLETED",
      estimatedMinutes: 30,
    });

    expect(parsed.status).toBe("COMPLETED");
  });

  it("accepts task list filters and sorting query params", () => {
    const parsed = taskListQuerySchema.parse({
      status: "IN_PROGRESS",
      type: "REVIEW",
      deferrable: "true",
      sort: "deadline",
      order: "asc",
      q: "physics",
    });

    expect(parsed.deferrable).toBe(true);
    expect(parsed.sort).toBe("deadline");
  });
});
