import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import {
  taskListQuerySchema,
  taskListResponseSchema,
  type TaskCreateInput,
  type TaskListItem,
  type TaskListQuery,
  type TaskUpdateInput,
} from "@/lib/schemas/task";

function parseTags(tags: string): string[] {
  try {
    const value = JSON.parse(tags);
    return Array.isArray(value) ? value.filter((item) => typeof item === "string") : [];
  } catch {
    return [];
  }
}

type DbTask = {
  id: string;
  title: string;
  description: string | null;
  type: TaskListItem["type"];
  subject: string | null;
  deadline: Date | null;
  estimatedMinutes: number | null;
  priority: number;
  urgency: number;
  deferrable: boolean;
  status: TaskListItem["status"];
  tags: string;
  goalId: string | null;
  courseId: string | null;
  resourceId: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export function serializeTask(task: DbTask): TaskListItem {
  return {
    ...task,
    deadline: task.deadline?.toISOString() ?? null,
    tags: parseTags(task.tags),
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
  };
}

export function buildTaskWhere(query: TaskListQuery): Prisma.TaskWhereInput {
  return {
    status: query.status,
    type: query.type,
    subject: query.subject ? { contains: query.subject } : undefined,
    courseId: query.courseId,
    deferrable: query.deferrable,
    OR: query.q
      ? [
          { title: { contains: query.q } },
          { description: { contains: query.q } },
          { subject: { contains: query.q } },
        ]
      : undefined,
  };
}

export function toTaskMutationData(input: TaskCreateInput): Prisma.TaskUncheckedCreateInput;
export function toTaskMutationData(input: TaskUpdateInput): Prisma.TaskUncheckedUpdateInput;
export function toTaskMutationData(input: TaskCreateInput | TaskUpdateInput) {
  const data: Record<string, unknown> = { ...input };

  if ("deadline" in data) {
    data.deadline = input.deadline ? new Date(input.deadline) : input.deadline;
  }

  if ("tags" in data) {
    data.tags = input.tags ? JSON.stringify(input.tags) : undefined;
  }

  return data;
}

export async function getTaskList(input: unknown = {}) {
  const query = taskListQuerySchema.parse(input);
  const tasks = await prisma.task.findMany({
    where: buildTaskWhere(query),
    orderBy: [{ [query.sort]: query.order }, { createdAt: "desc" }],
  });

  return taskListResponseSchema.parse({
    tasks: tasks.map(serializeTask),
  });
}

export async function createTask(input: TaskCreateInput) {
  const task = await prisma.task.create({
    data: toTaskMutationData(input),
  });

  return serializeTask(task);
}

export async function updateTask(id: string, input: TaskUpdateInput) {
  const task = await prisma.task.update({
    where: { id },
    data: toTaskMutationData(input),
  });

  return serializeTask(task);
}

export async function deleteTask(id: string) {
  await prisma.task.delete({
    where: { id },
  });

  return { id, deleted: true };
}
