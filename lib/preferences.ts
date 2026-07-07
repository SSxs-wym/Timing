import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import {
  preferenceResponseSchema,
  type PreferenceResponse,
  type PreferenceUpdateInput,
} from "@/lib/schemas/preference";

const DEFAULT_PREFERENCE_ID = "pref-default";

type DbPreference = {
  id: string;
  wakeUpTime: string;
  sleepTime: string;
  napTime: string | null;
  availableStudyTimeRanges: string;
  preferredFocusMinutes: number;
  preferredBreakMinutes: number;
  dailyMaxStudyMinutes: number;
  difficultTasksAllowedAtNight: boolean;
  sleepReportReminderOffsetMins: number;
  weakSubjects: string;
  preferredStudyModes: string;
  createdAt: Date;
  updatedAt: Date;
};

function parseStringArray(value: string): string[] {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function serializePreference(preference: DbPreference): PreferenceResponse {
  return preferenceResponseSchema.parse({
    id: preference.id,
    wakeUpTime: preference.wakeUpTime,
    sleepTime: preference.sleepTime,
    napTime: preference.napTime,
    availableStudyTimeRanges: parseStringArray(preference.availableStudyTimeRanges),
    preferredFocusMinutes: preference.preferredFocusMinutes,
    preferredBreakMinutes: preference.preferredBreakMinutes,
    dailyMaxStudyMinutes: preference.dailyMaxStudyMinutes,
    difficultTasksAllowedAtNight: preference.difficultTasksAllowedAtNight,
    sleepReportReminderOffsetMins: preference.sleepReportReminderOffsetMins,
    createdAt: preference.createdAt.toISOString(),
    updatedAt: preference.updatedAt.toISOString(),
  });
}

export function toPreferenceMutationData(
  input: PreferenceUpdateInput,
): Prisma.UserPreferenceUpdateInput {
  return {
    ...input,
    availableStudyTimeRanges: input.availableStudyTimeRanges
      ? JSON.stringify(input.availableStudyTimeRanges)
      : undefined,
  };
}

export async function getPreference() {
  const preference = await prisma.userPreference.upsert({
    where: { id: DEFAULT_PREFERENCE_ID },
    update: {},
    create: {
      id: DEFAULT_PREFERENCE_ID,
      wakeUpTime: "07:00",
      sleepTime: "23:30",
      napTime: "13:00-13:30",
      availableStudyTimeRanges: JSON.stringify(["08:00-11:30", "14:00-17:30", "19:00-22:30"]),
      preferredFocusMinutes: 50,
      preferredBreakMinutes: 10,
      dailyMaxStudyMinutes: 360,
      difficultTasksAllowedAtNight: false,
      sleepReportReminderOffsetMins: 30,
      weakSubjects: JSON.stringify([]),
      preferredStudyModes: JSON.stringify(["POMODORO", "FOCUS_TIMER"]),
    },
  });

  return serializePreference(preference);
}

export async function updatePreference(input: PreferenceUpdateInput) {
  const preference = await prisma.userPreference.update({
    where: { id: DEFAULT_PREFERENCE_ID },
    data: toPreferenceMutationData(input),
  });

  return serializePreference(preference);
}
