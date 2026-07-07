import { describe, expect, it } from "vitest";

import {
  planItemCreateSchema,
  planItemListResponseSchema,
  planItemRangeQuerySchema,
  planItemUpdateSchema,
} from "@/lib/schemas/plan-item";

describe("plan item schemas", () => {
  it("accepts a manual plan item with a task link", () => {
    const parsed = planItemCreateSchema.parse({
      title: "Finish math homework",
      date: "2026-07-07",
      startTime: "09:00",
      endTime: "10:00",
      taskId: "task-advanced-math-homework",
      plannedMinutes: 60,
      completionStatus: "NOT_STARTED",
    });

    expect(parsed.aiGenerated).toBe(false);
    expect(parsed.plannedMinutes).toBe(60);
  });

  it("rejects a plan item ending before it starts", () => {
    expect(() =>
      planItemCreateSchema.parse({
        title: "Invalid block",
        date: "2026-07-07",
        startTime: "11:00",
        endTime: "10:00",
      }),
    ).toThrow();
  });

  it("allows a status-only update", () => {
    const parsed = planItemUpdateSchema.parse({
      completionStatus: "COMPLETED",
    });

    expect(parsed.completionStatus).toBe("COMPLETED");
  });

  it("requires a complete date and time set when adjusting schedule", () => {
    expect(() =>
      planItemUpdateSchema.parse({
        startTime: "14:00",
      }),
    ).toThrow();
  });

  it("defaults the range query to a single date", () => {
    const parsed = planItemRangeQuerySchema.parse({
      date: "2026-07-07",
    });

    expect(parsed.from).toBe("2026-07-07");
    expect(parsed.to).toBe("2026-07-07");
  });

  it("accepts serialized plan item responses with related task and course summaries", () => {
    const parsed = planItemListResponseSchema.parse({
      planItems: [
        {
          id: "plan-math-homework",
          title: "Finish math homework",
          startTime: "2026-07-07T09:00:00.000Z",
          endTime: "2026-07-07T10:00:00.000Z",
          taskId: "task-advanced-math-homework",
          courseId: null,
          goalId: null,
          resourceId: null,
          plannedMinutes: 60,
          actualMinutes: null,
          completionStatus: "NOT_STARTED",
          aiGenerated: false,
          userNote: null,
          createdAt: "2026-07-06T00:00:00.000Z",
          updatedAt: "2026-07-06T00:00:00.000Z",
          task: {
            id: "task-advanced-math-homework",
            title: "Advanced Math Homework Part 1",
            subject: "Advanced Mathematics",
            status: "NOT_STARTED",
          },
          course: null,
        },
      ],
    });

    expect(parsed.planItems[0].task?.title).toBe("Advanced Math Homework Part 1");
  });
});
