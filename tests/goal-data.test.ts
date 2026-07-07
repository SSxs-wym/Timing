import { describe, expect, it } from "vitest";

import { serializeGoal, toGoalMutationData } from "@/lib/goals";

describe("goal data helpers", () => {
  it("serializes JSON array fields and summary counts", () => {
    const serialized = serializeGoal({
      id: "goal-finals-review",
      name: "Review advanced mathematics before finals",
      type: "EXAM",
      deadline: new Date("2026-07-30T16:00:00.000Z"),
      currentLevel: "Can solve basic exercises.",
      targetOutcome: "Raise exam confidence.",
      dailyAvailableMinutes: 90,
      relatedSubjects: JSON.stringify(["Advanced Mathematics"]),
      weakAreas: JSON.stringify(["Series"]),
      generatedStages: JSON.stringify([]),
      generatedDailyTasks: JSON.stringify([]),
      progress: 18,
      createdAt: new Date("2026-07-06T00:00:00.000Z"),
      updatedAt: new Date("2026-07-06T00:00:00.000Z"),
      _count: {
        resources: 1,
        tasks: 2,
      },
    });

    expect(serialized.relatedSubjects).toEqual(["Advanced Mathematics"]);
    expect(serialized.resourceCount).toBe(1);
    expect(serialized.taskCount).toBe(2);
  });

  it("converts create input into Prisma data", () => {
    const data = toGoalMutationData({
      name: "Prepare for CET-6",
      type: "EXAM",
      deadline: "2026-08-20T16:00:00.000Z",
      currentLevel: "Vocabulary is weak.",
      targetOutcome: "Pass with 500+ score.",
      dailyAvailableMinutes: 60,
      relatedSubjects: ["English"],
      weakAreas: ["Listening"],
      progress: 20,
    });

    expect(data.deadline).toEqual(new Date("2026-08-20T16:00:00.000Z"));
    expect(data.relatedSubjects).toBe(JSON.stringify(["English"]));
    expect(data.generatedStages).toBe(JSON.stringify([]));
  });
});
