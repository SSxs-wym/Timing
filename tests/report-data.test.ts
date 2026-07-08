import { describe, expect, it } from "vitest";

import { buildDailyReportDraft, dailyReportDraftToAiInput, serializeDailyReport } from "@/lib/reports";

describe("report data helpers", () => {
  it("builds daily report stats from plan items and focus records", () => {
    const draft = buildDailyReportDraft({
      date: "2026-07-08",
      planItems: [
        {
          title: "Math homework",
          taskId: "task-1",
          completionStatus: "COMPLETED",
          plannedMinutes: 60,
          task: { subject: "Math", title: "Math homework" },
        },
        {
          title: "English reading",
          taskId: "task-2",
          completionStatus: "PARTIALLY_COMPLETED",
          plannedMinutes: 40,
          task: { subject: "English", title: "English reading" },
        },
        {
          title: "Physics review",
          taskId: "task-3",
          completionStatus: "POSTPONED",
          plannedMinutes: 30,
          task: { subject: "Physics", title: "Physics review" },
        },
      ],
      focusRecords: [{ durationMinutes: 50 }, { durationMinutes: 25 }],
      goals: [{ name: "Prepare CET-6", progress: 20 }],
      executionIssues: "Felt tired.",
      aiSuggestionsForTomorrow: "Do physics first.",
    });

    expect(draft.plannedTaskCount).toBe(3);
    expect(draft.completedTaskCount).toBe(1);
    expect(draft.partiallyCompletedTaskCount).toBe(1);
    expect(draft.notCompletedTaskCount).toBe(1);
    expect(draft.focusMinutes).toBe(75);
    expect(JSON.parse(String(draft.studyTimeBySubject))).toEqual({
      English: 40,
      Math: 60,
      Physics: 30,
    });
    expect(JSON.parse(String(draft.delayedTasks))).toEqual(["Physics review"]);
  });

  it("serializes JSON fields from DailyReport", () => {
    const serialized = serializeDailyReport({
      id: "report-1",
      date: new Date("2026-07-08T00:00:00.000Z"),
      plannedTaskCount: 1,
      completedTaskCount: 1,
      partiallyCompletedTaskCount: 0,
      notCompletedTaskCount: 0,
      focusMinutes: 50,
      studyTimeBySubject: JSON.stringify({ Math: 50 }),
      pushedForwardGoals: JSON.stringify(["Math final"]),
      delayedTasks: JSON.stringify([]),
      executionIssues: "",
      aiSuggestionsForTomorrow: "Keep going.",
      createdAt: new Date("2026-07-08T22:00:00.000Z"),
      updatedAt: new Date("2026-07-08T22:00:00.000Z"),
    });

    expect(serialized.studyTimeBySubject.Math).toBe(50);
    expect(serialized.pushedForwardGoals).toEqual(["Math final"]);
  });

  it("formats daily report draft as AI input", () => {
    const input = dailyReportDraftToAiInput({
      date: new Date("2026-07-08T00:00:00.000Z"),
      plannedTaskCount: 2,
      completedTaskCount: 1,
      partiallyCompletedTaskCount: 0,
      notCompletedTaskCount: 1,
      focusMinutes: 75,
      studyTimeBySubject: JSON.stringify({ Math: 75 }),
      pushedForwardGoals: JSON.stringify(["Math final"]),
      delayedTasks: JSON.stringify(["Physics review"]),
      executionIssues: "Felt tired.",
      aiSuggestionsForTomorrow: "",
    });

    expect(input).toContain("plannedTaskCount");
    expect(input).toContain("Physics review");
  });
});
