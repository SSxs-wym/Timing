import { describe, expect, it } from "vitest";

import {
  preferenceResponseSchema,
  preferenceUpdateSchema,
} from "@/lib/schemas/preference";

describe("preference schemas", () => {
  it("accepts personal rhythm settings", () => {
    const parsed = preferenceUpdateSchema.parse({
      wakeUpTime: "07:00",
      sleepTime: "23:30",
      napTime: "13:00-13:30",
      availableStudyTimeRanges: ["08:00-11:30", "14:00-17:30"],
      preferredFocusMinutes: 50,
      preferredBreakMinutes: 10,
      dailyMaxStudyMinutes: 360,
      difficultTasksAllowedAtNight: false,
      sleepReportReminderOffsetMins: 30,
    });

    expect(parsed.availableStudyTimeRanges).toHaveLength(2);
  });

  it("rejects invalid study time ranges", () => {
    expect(() =>
      preferenceUpdateSchema.parse({
        availableStudyTimeRanges: ["18:00-17:00"],
      }),
    ).toThrow();
  });

  it("accepts a serialized preference response", () => {
    const parsed = preferenceResponseSchema.parse({
      id: "pref-default",
      wakeUpTime: "07:00",
      sleepTime: "23:30",
      napTime: "13:00-13:30",
      availableStudyTimeRanges: ["08:00-11:30"],
      preferredFocusMinutes: 50,
      preferredBreakMinutes: 10,
      dailyMaxStudyMinutes: 360,
      difficultTasksAllowedAtNight: false,
      sleepReportReminderOffsetMins: 30,
      createdAt: "2026-07-06T00:00:00.000Z",
      updatedAt: "2026-07-06T00:00:00.000Z",
    });

    expect(parsed.sleepReportReminderOffsetMins).toBe(30);
  });
});
