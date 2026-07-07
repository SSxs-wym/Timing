import { describe, expect, it } from "vitest";

import {
  buildPlanItemRangeWhere,
  makePlanDateTime,
  serializePlanItem,
  toPlanItemCreateData,
} from "@/lib/plan-items";

describe("plan item data helpers", () => {
  it("combines a date and time into a deterministic ISO datetime", () => {
    expect(makePlanDateTime("2026-07-07", "09:30").toISOString()).toBe(
      "2026-07-07T09:30:00.000Z",
    );
  });

  it("computes planned minutes when create input does not provide it", () => {
    const data = toPlanItemCreateData({
      title: "Practice set",
      date: "2026-07-07",
      startTime: "09:00",
      endTime: "10:30",
      aiGenerated: false,
    });

    expect(data.plannedMinutes).toBe(90);
  });

  it("builds an inclusive day range filter", () => {
    const where = buildPlanItemRangeWhere({
      from: "2026-07-07",
      to: "2026-07-08",
    });

    expect(where.startTime).toEqual({
      gte: new Date("2026-07-07T00:00:00.000Z"),
      lt: new Date("2026-07-09T00:00:00.000Z"),
    });
  });

  it("serializes plan items with nested task and course summaries", () => {
    const serialized = serializePlanItem({
      id: "plan-1",
      title: "Physics review",
      startTime: new Date("2026-07-07T14:00:00.000Z"),
      endTime: new Date("2026-07-07T14:45:00.000Z"),
      taskId: "task-physics-review",
      courseId: "course-physics",
      goalId: null,
      resourceId: null,
      plannedMinutes: 45,
      actualMinutes: null,
      completionStatus: "IN_PROGRESS",
      aiGenerated: false,
      userNote: "Bring notes.",
      createdAt: new Date("2026-07-06T00:00:00.000Z"),
      updatedAt: new Date("2026-07-06T00:00:00.000Z"),
      task: {
        id: "task-physics-review",
        title: "Review physics lecture notes",
        subject: "College Physics",
        status: "IN_PROGRESS",
      },
      course: {
        id: "course-physics",
        name: "College Physics",
        dayOfWeek: 1,
        startTime: "10:00",
        endTime: "11:40",
        isProtected: true,
      },
    });

    expect(serialized.task?.subject).toBe("College Physics");
    expect(serialized.course?.isProtected).toBe(true);
  });
});
