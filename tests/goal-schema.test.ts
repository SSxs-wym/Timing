import { describe, expect, it } from "vitest";

import { goalCreateSchema, goalListResponseSchema, goalUpdateSchema } from "@/lib/schemas/goal";

describe("goal schemas", () => {
  it("accepts a manually created study goal", () => {
    const parsed = goalCreateSchema.parse({
      name: "Prepare for CET-6",
      type: "EXAM",
      deadline: "2026-08-20T16:00:00.000Z",
      currentLevel: "Vocabulary is weak.",
      targetOutcome: "Pass with 500+ score.",
      dailyAvailableMinutes: 60,
      relatedSubjects: "English, Listening",
      weakAreas: ["Listening", "Writing"],
      progress: 20,
    });

    expect(parsed.relatedSubjects).toEqual(["English", "Listening"]);
    expect(parsed.weakAreas).toEqual(["Listening", "Writing"]);
  });

  it("accepts progress-only goal updates", () => {
    const parsed = goalUpdateSchema.parse({
      progress: 45,
    });

    expect(parsed.progress).toBe(45);
  });

  it("rejects out-of-range progress", () => {
    expect(() =>
      goalCreateSchema.parse({
        name: "Invalid goal",
        type: "GENERAL",
        targetOutcome: "Impossible progress",
        progress: 101,
      }),
    ).toThrow();
  });

  it("accepts serialized goal list responses with summaries", () => {
    const parsed = goalListResponseSchema.parse({
      goals: [
        {
          id: "goal-finals-review",
          name: "Review advanced mathematics before finals",
          type: "EXAM",
          deadline: "2026-07-30T16:00:00.000Z",
          currentLevel: "Can solve basic exercises.",
          targetOutcome: "Raise exam confidence.",
          dailyAvailableMinutes: 90,
          relatedSubjects: ["Advanced Mathematics"],
          weakAreas: ["Series"],
          generatedStages: [],
          generatedDailyTasks: [],
          progress: 18,
          createdAt: "2026-07-06T00:00:00.000Z",
          updatedAt: "2026-07-06T00:00:00.000Z",
          resourceCount: 1,
          taskCount: 2,
        },
      ],
    });

    expect(parsed.goals[0].resourceCount).toBe(1);
  });
});
