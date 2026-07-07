import { describe, expect, it } from "vitest";

import { courseCreateSchema, courseResponseSchema, courseUpdateSchema } from "@/lib/schemas/course";

describe("course schemas", () => {
  it("accepts a protected weekly course", () => {
    const parsed = courseCreateSchema.parse({
      name: "Linear Algebra",
      dayOfWeek: 2,
      startTime: "09:00",
      endTime: "10:40",
      location: "Room B-301",
      teacherNote: "Bring workbook.",
      repeatRule: "WEEKLY",
      isProtected: true,
    });

    expect(parsed.isProtected).toBe(true);
  });

  it("rejects courses ending before they start", () => {
    expect(() =>
      courseCreateSchema.parse({
        name: "Bad course",
        dayOfWeek: 3,
        startTime: "11:00",
        endTime: "10:00",
        repeatRule: "WEEKLY",
        isProtected: true,
      }),
    ).toThrow();
  });

  it("accepts partial course updates", () => {
    const parsed = courseUpdateSchema.parse({
      location: "Room C-102",
      isProtected: false,
    });

    expect(parsed.location).toBe("Room C-102");
  });

  it("accepts a serialized course response", () => {
    const parsed = courseResponseSchema.parse({
      id: "course-linear-algebra",
      name: "Linear Algebra",
      dayOfWeek: 2,
      startTime: "09:00",
      endTime: "10:40",
      location: "Room B-301",
      teacherNote: null,
      repeatRule: "WEEKLY",
      isProtected: true,
      createdAt: "2026-07-06T00:00:00.000Z",
      updatedAt: "2026-07-06T00:00:00.000Z",
    });

    expect(parsed.name).toBe("Linear Algebra");
  });
});
