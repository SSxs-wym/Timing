import { prisma } from "@/lib/prisma";
import { taskListResponseSchema, type TaskListItem } from "@/lib/schemas/task";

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

export async function getTaskList() {
  const tasks = await prisma.task.findMany({
    orderBy: [{ deadline: "asc" }, { priority: "desc" }, { urgency: "desc" }],
  });

  return taskListResponseSchema.parse({
    tasks: tasks.map(serializeTask),
  });
}
