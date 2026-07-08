import { z } from "zod";

export const dailyReportCreateSchema = z.object({
  date: z.iso.date(),
  executionIssues: z.string().trim().max(2000).optional().default(""),
});

export const dailyReportResponseSchema = z.object({
  id: z.string(),
  date: z.iso.datetime(),
  plannedTaskCount: z.number().int().min(0),
  completedTaskCount: z.number().int().min(0),
  partiallyCompletedTaskCount: z.number().int().min(0),
  notCompletedTaskCount: z.number().int().min(0),
  focusMinutes: z.number().int().min(0),
  studyTimeBySubject: z.record(z.string(), z.number().int().min(0)),
  pushedForwardGoals: z.array(z.string()),
  delayedTasks: z.array(z.string()),
  executionIssues: z.string(),
  aiSuggestionsForTomorrow: z.string(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const dailyReportListResponseSchema = z.object({
  reports: z.array(dailyReportResponseSchema),
});

export type DailyReportCreateInput = z.infer<typeof dailyReportCreateSchema>;
export type DailyReportResponse = z.infer<typeof dailyReportResponseSchema>;
