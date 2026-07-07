import { describe, expect, it } from "vitest";

import { serializeCourse } from "@/lib/courses";

describe("course data helpers", () => {
  it("serializes course dates for API responses", () => {
    const serialized = serializeCourse({
      id: "course-linear-algebra",
      name: "Linear Algebra",
      dayOfWeek: 2,
      startTime: "09:00",
      endTime: "10:40",
      location: "Room B-301",
      teacherNote: null,
      repeatRule: "WEEKLY",
      isProtected: true,
      createdAt: new Date("2026-07-06T00:00:00.000Z"),
      updatedAt: new Date("2026-07-06T00:00:00.000Z"),
    });

    expect(serialized.createdAt).toBe("2026-07-06T00:00:00.000Z");
  });
});
