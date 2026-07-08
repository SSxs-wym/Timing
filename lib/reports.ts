import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import {
  dailyReportResponseSchema,
  type DailyReportCreateInput,
  type DailyReportResponse,
} from "@/lib/schemas/report";

type ReportPlanItem = {
  title: string;
  taskId: string | null;
  completionStatus:
    | "NOT_STARTED"
    | "IN_PROGRESS"
    | "COMPLETED"
    | "PARTIALLY_COMPLETED"
    | "NOT_COMPLETED"
    | "POSTPONED";
  plannedMinutes: number;
  task: {
    subject: string | null;
    title: string;
  } | null;
};

type ReportFocusRecord = {
  durationMinutes: number;
};

type ReportGoal = {
  name: string;
  progress: number;
};

type DbDailyReport = {
  id: string;
  date: Date;
  plannedTaskCount: number;
  completedTaskCount: number;
  partiallyCompletedTaskCount: number;
  notCompletedTaskCount: number;
  focusMinutes: number;
  studyTimeBySubject: string;
  pushedForwardGoals: string;
  delayedTasks: string;
  executionIssues: string;
  aiSuggestionsForTomorrow: string;
  createdAt: Date;
  updatedAt: Date;
};

export function buildDailyReportDraft({
  aiSuggestionsForTomorrow,
  date,
  executionIssues,
  focusRecords,
  goals,
  planItems,
}: {
  date: string;
  planItems: ReportPlanItem[];
  focusRecords: ReportFocusRecord[];
  goals: ReportGoal[];
  executionIssues: string;
  aiSuggestionsForTomorrow: string;
}): Prisma.DailyReportUncheckedCreateInput {
  const completedTaskCount = planItems.filter((item) => item.completionStatus === "COMPLETED").length;
  const partiallyCompletedTaskCount = planItems.filter(
    (item) => item.completionStatus === "PARTIALLY_COMPLETED",
  ).length;
  const notCompletedTaskCount = planItems.filter((item) =>
    ["NOT_COMPLETED", "POSTPONED"].includes(item.completionStatus),
  ).length;
  const studyTimeBySubject = planItems.reduce<Record<string, number>>((result, item) => {
    const subject = item.task?.subject ?? "Unassigned";
    result[subject] = (result[subject] ?? 0) + item.plannedMinutes;
    return result;
  }, {});

  return {
    date: new Date(`${date}T00:00:00.000Z`),
    plannedTaskCount: planItems.length,
    completedTaskCount,
    partiallyCompletedTaskCount,
    notCompletedTaskCount,
    focusMinutes: focusRecords.reduce((sum, record) => sum + record.durationMinutes, 0),
    studyTimeBySubject: JSON.stringify(sortRecord(studyTimeBySubject)),
    pushedForwardGoals: JSON.stringify(goals.filter((goal) => goal.progress > 0).map((goal) => goal.name)),
    delayedTasks: JSON.stringify(
      planItems
        .filter((item) => item.completionStatus === "POSTPONED" || item.completionStatus === "NOT_COMPLETED")
        .map((item) => item.task?.title ?? item.title),
    ),
    executionIssues,
    aiSuggestionsForTomorrow,
  };
}

export function serializeDailyReport(report: DbDailyReport): DailyReportResponse {
  return dailyReportResponseSchema.parse({
    id: report.id,
    date: report.date.toISOString(),
    plannedTaskCount: report.plannedTaskCount,
    completedTaskCount: report.completedTaskCount,
    partiallyCompletedTaskCount: report.partiallyCompletedTaskCount,
    notCompletedTaskCount: report.notCompletedTaskCount,
    focusMinutes: report.focusMinutes,
    studyTimeBySubject: parseRecord(report.studyTimeBySubject),
    pushedForwardGoals: parseStringArray(report.pushedForwardGoals),
    delayedTasks: parseStringArray(report.delayedTasks),
    executionIssues: report.executionIssues,
    aiSuggestionsForTomorrow: report.aiSuggestionsForTomorrow,
    createdAt: report.createdAt.toISOString(),
    updatedAt: report.updatedAt.toISOString(),
  });
}

export function dailyReportDraftToAiInput(
  draft: Omit<Prisma.DailyReportUncheckedCreateInput, "id" | "createdAt" | "updatedAt">,
) {
  return JSON.stringify({
    date: draft.date instanceof Date ? draft.date.toISOString().slice(0, 10) : draft.date,
    plannedTaskCount: draft.plannedTaskCount,
    completedTaskCount: draft.completedTaskCount,
    partiallyCompletedTaskCount: draft.partiallyCompletedTaskCount,
    notCompletedTaskCount: draft.notCompletedTaskCount,
    focusMinutes: draft.focusMinutes,
    studyTimeBySubject: parseRecord(String(draft.studyTimeBySubject)),
    pushedForwardGoals: parseStringArray(String(draft.pushedForwardGoals)),
    delayedTasks: parseStringArray(String(draft.delayedTasks)),
    executionIssues: draft.executionIssues,
  });
}

export async function getDailyReports() {
  const reports = await prisma.dailyReport.findMany({
    orderBy: { date: "desc" },
  });

  return { reports: reports.map(serializeDailyReport) };
}

export async function upsertDailyReport(
  input: DailyReportCreateInput,
  aiSuggestionsForTomorrow: string,
) {
  const draft = await buildDailyReportDraftFromDatabase(input, aiSuggestionsForTomorrow);
  const report = await prisma.dailyReport.upsert({
    where: {
      date: draft.date,
    },
    update: draft,
    create: draft,
  });

  return serializeDailyReport(report);
}

export async function buildDailyReportAiInput(input: DailyReportCreateInput) {
  return dailyReportDraftToAiInput(await buildDailyReportDraftFromDatabase(input, ""));
}

async function buildDailyReportDraftFromDatabase(
  input: DailyReportCreateInput,
  aiSuggestionsForTomorrow: string,
) {
  const start = new Date(`${input.date}T00:00:00.000Z`);
  const end = new Date(start);
  end.setUTCDate(start.getUTCDate() + 1);

  const [planItems, focusRecords, goals] = await Promise.all([
    prisma.planItem.findMany({
      where: {
        startTime: {
          gte: start,
          lt: end,
        },
      },
      include: {
        task: {
          select: {
            title: true,
            subject: true,
          },
        },
      },
    }),
    prisma.focusRecord.findMany({
      where: {
        startTime: {
          gte: start,
          lt: end,
        },
      },
      select: {
        durationMinutes: true,
      },
    }),
    prisma.goal.findMany({
      select: {
        name: true,
        progress: true,
      },
    }),
  ]);
  return buildDailyReportDraft({
    date: input.date,
    planItems,
    focusRecords,
    goals,
    executionIssues: input.executionIssues,
    aiSuggestionsForTomorrow,
  });
}

function parseStringArray(value: string): string[] {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function parseRecord(value: string): Record<string, number> {
  try {
    const parsed = JSON.parse(value);

    if (!isRecord(parsed)) {
      return {};
    }

    return Object.fromEntries(
      Object.entries(parsed).filter((entry): entry is [string, number] => typeof entry[1] === "number"),
    );
  } catch {
    return {};
  }
}

function sortRecord(value: Record<string, number>) {
  return Object.fromEntries(Object.entries(value).sort(([first], [second]) => first.localeCompare(second)));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
