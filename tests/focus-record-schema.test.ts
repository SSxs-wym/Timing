import { describe, expect, it } from "vitest";

import {
  focusRecordCreateSchema,
  focusRecordListResponseSchema,
  focusRecordQuerySchema,
} from "@/lib/schemas/focus-record";

describe("focus record schemas", () => {
  it("accepts a focus timer record bound to a task", () => {
    const parsed = focusRecordCreateSchema.parse({
      taskId: "task-advanced-math-homework",
      startTime: "2026-07-07T09:00:00.000Z",
      endTime: "2026-07-07T09:35:00.000Z",
      durationMinutes: 35,
      mode: "FOCUS_TIMER",
      completionNote: "Finished examples.",
    });

    expect(parsed.mode).toBe("FOCUS_TIMER");
    expect(parsed.taskId).toBe("task-advanced-math-homework");
  });

  it("rejects records ending before they start", () => {
    expect(() =>
      focusRecordCreateSchema.parse({
        startTime: "2026-07-07T10:00:00.000Z",
        endTime: "2026-07-07T09:30:00.000Z",
        durationMinutes: 30,
        mode: "POMODORO",
      }),
    ).toThrow();
  });

  it("defaults the query to a single date", () => {
    const parsed = focusRecordQuerySchema.parse({
      date: "2026-07-07",
    });

    expect(parsed.from).toBe("2026-07-07");
    expect(parsed.to).toBe("2026-07-07");
  });

  it("accepts serialized responses with task summaries", () => {
    const parsed = focusRecordListResponseSchema.parse({
      focusRecords: [
        {
          id: "focus-1",
          taskId: "task-physics-review",
          startTime: "2026-07-07T14:00:00.000Z",
          endTime: "2026-07-07T14:45:00.000Z",
          durationMinutes: 45,
          mode: "POMODORO",
          completionNote: "Good review.",
          createdAt: "2026-07-07T14:45:00.000Z",
          task: {
            id: "task-physics-review",
            title: "Review physics lecture notes",
            subject: "College Physics",
            status: "IN_PROGRESS",
          },
        },
      ],
      summary: {
        totalMinutes: 45,
        sessionCount: 1,
        focusTimerCount: 0,
        pomodoroCount: 1,
        boundTaskCount: 1,
      },
    });

    expect(parsed.summary.totalMinutes).toBe(45);
    expect(parsed.focusRecords[0].task?.subject).toBe("College Physics");
  });
});
