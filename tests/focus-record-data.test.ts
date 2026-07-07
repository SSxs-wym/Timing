import { describe, expect, it } from "vitest";

import {
  buildFocusRecordRangeWhere,
  getFocusSummary,
  serializeFocusRecord,
  toFocusRecordCreateData,
} from "@/lib/focus-records";

describe("focus record data helpers", () => {
  it("builds an inclusive day range filter", () => {
    const where = buildFocusRecordRangeWhere({
      from: "2026-07-07",
      to: "2026-07-08",
    });

    expect(where.startTime).toEqual({
      gte: new Date("2026-07-07T00:00:00.000Z"),
      lt: new Date("2026-07-09T00:00:00.000Z"),
    });
  });

  it("converts create input into Prisma data", () => {
    const data = toFocusRecordCreateData({
      taskId: "task-advanced-math-homework",
      startTime: "2026-07-07T09:00:00.000Z",
      endTime: "2026-07-07T09:25:00.000Z",
      durationMinutes: 25,
      mode: "POMODORO",
      completionNote: "First Pomodoro.",
    });

    expect(data.startTime).toEqual(new Date("2026-07-07T09:00:00.000Z"));
    expect(data.taskId).toBe("task-advanced-math-homework");
  });

  it("serializes focus records with nested task summaries", () => {
    const serialized = serializeFocusRecord({
      id: "focus-1",
      taskId: "task-physics-review",
      startTime: new Date("2026-07-07T14:00:00.000Z"),
      endTime: new Date("2026-07-07T14:45:00.000Z"),
      durationMinutes: 45,
      mode: "FOCUS_TIMER",
      completionNote: null,
      createdAt: new Date("2026-07-07T14:45:00.000Z"),
      task: {
        id: "task-physics-review",
        title: "Review physics lecture notes",
        subject: "College Physics",
        status: "IN_PROGRESS",
      },
    });

    expect(serialized.startTime).toBe("2026-07-07T14:00:00.000Z");
    expect(serialized.task?.title).toBe("Review physics lecture notes");
  });

  it("summarizes today's focus records", () => {
    const summary = getFocusSummary([
      {
        id: "focus-1",
        taskId: "task-1",
        startTime: "2026-07-07T09:00:00.000Z",
        endTime: "2026-07-07T09:25:00.000Z",
        durationMinutes: 25,
        mode: "POMODORO",
        completionNote: null,
        createdAt: "2026-07-07T09:25:00.000Z",
        task: null,
      },
      {
        id: "focus-2",
        taskId: null,
        startTime: "2026-07-07T10:00:00.000Z",
        endTime: "2026-07-07T10:40:00.000Z",
        durationMinutes: 40,
        mode: "FOCUS_TIMER",
        completionNote: null,
        createdAt: "2026-07-07T10:40:00.000Z",
        task: null,
      },
    ]);

    expect(summary).toEqual({
      totalMinutes: 65,
      sessionCount: 2,
      focusTimerCount: 1,
      pomodoroCount: 1,
      boundTaskCount: 1,
    });
  });
});
