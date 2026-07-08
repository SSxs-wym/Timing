import { describe, expect, it } from "vitest";

import { dailyReportCreateSchema, dailyReportResponseSchema } from "@/lib/schemas/report";

describe("report schemas", () => {
  it("accepts daily report creation input", () => {
    const parsed = dailyReportCreateSchema.parse({
      date: "2026-07-08",
      executionIssues: "Evening study was interrupted.",
    });

    expect(parsed.date).toBe("2026-07-08");
  });

  it("accepts serialized daily report responses", () => {
    const parsed = dailyReportResponseSchema.parse({
      id: "report-1",
      date: "2026-07-08T00:00:00.000Z",
      plannedTaskCount: 3,
      completedTaskCount: 1,
      partiallyCompletedTaskCount: 1,
      notCompletedTaskCount: 1,
      focusMinutes: 90,
      studyTimeBySubject: { Math: 60, English: 30 },
      pushedForwardGoals: ["Prepare CET-6"],
      delayedTasks: ["Physics review"],
      executionIssues: "Tired at night.",
      aiSuggestionsForTomorrow: "Start with physics review.",
      createdAt: "2026-07-08T22:00:00.000Z",
      updatedAt: "2026-07-08T22:00:00.000Z",
    });

    expect(parsed.studyTimeBySubject.Math).toBe(60);
  });
});
