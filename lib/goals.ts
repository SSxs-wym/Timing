import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import {
  goalListResponseSchema,
  type GoalCreateInput,
  type GoalResponse,
  type GoalUpdateInput,
} from "@/lib/schemas/goal";

type DbGoal = {
  id: string;
  name: string;
  type: GoalResponse["type"];
  deadline: Date | null;
  currentLevel: string | null;
  targetOutcome: string;
  dailyAvailableMinutes: number | null;
  relatedSubjects: string;
  weakAreas: string;
  generatedStages: string;
  generatedDailyTasks: string;
  progress: number;
  createdAt: Date;
  updatedAt: Date;
  _count: {
    resources: number;
    tasks: number;
  };
};

function parseStringArray(value: string): string[] {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function serializeGoal(goal: DbGoal): GoalResponse {
  return {
    id: goal.id,
    name: goal.name,
    type: goal.type,
    deadline: goal.deadline?.toISOString() ?? null,
    currentLevel: goal.currentLevel,
    targetOutcome: goal.targetOutcome,
    dailyAvailableMinutes: goal.dailyAvailableMinutes,
    relatedSubjects: parseStringArray(goal.relatedSubjects),
    weakAreas: parseStringArray(goal.weakAreas),
    generatedStages: parseStringArray(goal.generatedStages),
    generatedDailyTasks: parseStringArray(goal.generatedDailyTasks),
    progress: goal.progress,
    createdAt: goal.createdAt.toISOString(),
    updatedAt: goal.updatedAt.toISOString(),
    resourceCount: goal._count.resources,
    taskCount: goal._count.tasks,
  };
}

export function toGoalMutationData(
  input: GoalCreateInput | GoalUpdateInput,
): Prisma.GoalUncheckedCreateInput | Prisma.GoalUncheckedUpdateInput {
  const data: Record<string, unknown> = {
    ...input,
  };

  if ("deadline" in input) {
    data.deadline = input.deadline ? new Date(input.deadline) : input.deadline;
  }

  if ("relatedSubjects" in input) {
    data.relatedSubjects = JSON.stringify(input.relatedSubjects ?? []);
  }

  if ("weakAreas" in input) {
    data.weakAreas = JSON.stringify(input.weakAreas ?? []);
  }

  if ("generatedStages" in input) {
    data.generatedStages = JSON.stringify(input.generatedStages ?? []);
  }

  if ("generatedDailyTasks" in input) {
    data.generatedDailyTasks = JSON.stringify(input.generatedDailyTasks ?? []);
  }

  if ("name" in input && "targetOutcome" in input) {
    data.relatedSubjects ??= JSON.stringify([]);
    data.weakAreas ??= JSON.stringify([]);
    data.generatedStages ??= JSON.stringify([]);
    data.generatedDailyTasks ??= JSON.stringify([]);
  }

  return data as Prisma.GoalUncheckedCreateInput | Prisma.GoalUncheckedUpdateInput;
}

export async function getGoalList() {
  const goals = await prisma.goal.findMany({
    include: {
      _count: {
        select: {
          resources: true,
          tasks: true,
        },
      },
    },
    orderBy: [{ deadline: "asc" }, { createdAt: "desc" }],
  });

  return goalListResponseSchema.parse({
    goals: goals.map(serializeGoal),
  });
}

export async function getGoalOptions() {
  return prisma.goal.findMany({
    orderBy: [{ deadline: "asc" }, { createdAt: "desc" }],
    select: {
      id: true,
      name: true,
    },
  });
}

export async function createGoal(input: GoalCreateInput) {
  const goal = await prisma.goal.create({
    data: toGoalMutationData(input) as Prisma.GoalUncheckedCreateInput,
    include: {
      _count: {
        select: {
          resources: true,
          tasks: true,
        },
      },
    },
  });

  return serializeGoal(goal);
}

export async function updateGoal(id: string, input: GoalUpdateInput) {
  const goal = await prisma.goal.update({
    where: { id },
    data: toGoalMutationData(input) as Prisma.GoalUncheckedUpdateInput,
    include: {
      _count: {
        select: {
          resources: true,
          tasks: true,
        },
      },
    },
  });

  return serializeGoal(goal);
}

export async function deleteGoal(id: string) {
  await prisma.goal.delete({
    where: { id },
  });

  return { id, deleted: true };
}
