import { describe, expect, it } from "vitest";

import { buildTaskWhere, toTaskMutationData } from "@/lib/tasks";

describe("task data helpers", () => {
  it("builds safe Prisma filters from task list query", () => {
    const where = buildTaskWhere({
      status: "IN_PROGRESS",
      type: "REVIEW",
      subject: "Physics",
      deferrable: false,
      q: "notes",
      sort: "deadline",
      order: "asc",
    });

    expect(where).toMatchObject({
      status: "IN_PROGRESS",
      type: "REVIEW",
      subject: { contains: "Physics" },
      deferrable: false,
    });
    expect(where.OR).toHaveLength(3);
  });

  it("converts task form input to Prisma mutation data", () => {
    const data = toTaskMutationData({
      title: "Read database chapter",
      description: "Take notes.",
      type: "READING",
      subject: "Database Systems",
      courseId: null,
      deadline: "2026-07-12T10:00:00.000Z",
      estimatedMinutes: 45,
      priority: 3,
      urgency: 2,
      deferrable: true,
      status: "NOT_STARTED",
      tags: ["reading", "database"],
    });

    expect(data.deadline).toEqual(new Date("2026-07-12T10:00:00.000Z"));
    expect(data.tags).toBe("[\"reading\",\"database\"]");
  });
});
