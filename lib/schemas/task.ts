import { z } from "zod";

export const taskSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().nullable(),
  type: z.enum([
    "HOMEWORK",
    "REVIEW",
    "EXAM_PREPARATION",
    "ONLINE_COURSE",
    "PRACTICE",
    "READING",
    "GENERAL_TODO",
  ]),
  subject: z.string().nullable(),
  deadline: z.iso.datetime().nullable(),
  estimatedMinutes: z.number().int().positive().nullable(),
  priority: z.number().int().min(1).max(5),
  urgency: z.number().int().min(1).max(5),
  deferrable: z.boolean(),
  status: z.enum([
    "NOT_STARTED",
    "IN_PROGRESS",
    "COMPLETED",
    "PARTIALLY_COMPLETED",
    "NOT_COMPLETED",
    "POSTPONED",
  ]),
  tags: z.array(z.string()),
  goalId: z.string().nullable(),
  resourceId: z.string().nullable(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const taskListResponseSchema = z.object({
  tasks: z.array(taskSchema),
});

export type TaskListItem = z.infer<typeof taskSchema>;
export type TaskListResponse = z.infer<typeof taskListResponseSchema>;
