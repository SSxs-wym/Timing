import { describe, expect, it } from "vitest";

import { serializePreference, toPreferenceMutationData } from "@/lib/preferences";

describe("preference data helpers", () => {
  it("serializes JSON study ranges for the UI and API", () => {
    const serialized = serializePreference({
      id: "pref-default",
      wakeUpTime: "07:00",
      sleepTime: "23:30",
      napTime: "13:00-13:30",
      availableStudyTimeRanges: JSON.stringify(["08:00-11:30", "14:00-17:30"]),
      preferredFocusMinutes: 50,
      preferredBreakMinutes: 10,
      dailyMaxStudyMinutes: 360,
      difficultTasksAllowedAtNight: false,
      sleepReportReminderOffsetMins: 30,
      weakSubjects: "[]",
      preferredStudyModes: "[]",
      createdAt: new Date("2026-07-06T00:00:00.000Z"),
      updatedAt: new Date("2026-07-06T00:00:00.000Z"),
    });

    expect(serialized.availableStudyTimeRanges).toEqual(["08:00-11:30", "14:00-17:30"]);
  });

  it("converts preference update input to Prisma mutation data", () => {
    const data = toPreferenceMutationData({
      wakeUpTime: "06:45",
      availableStudyTimeRanges: ["08:00-11:30"],
      difficultTasksAllowedAtNight: true,
    });

    expect(data.availableStudyTimeRanges).toBe("[\"08:00-11:30\"]");
  });
});
