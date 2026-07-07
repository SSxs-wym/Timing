import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import {
  planItemListResponseSchema,
  planItemRangeQuerySchema,
  type PlanItemCreateInput,
  type PlanItemRangeQuery,
  type PlanItemResponse,
  type PlanItemUpdateInput,
} from "@/lib/schemas/plan-item";

type DbPlanItem = {
  id: string;
  title: string;
  startTime: Date;
  endTime: Date;
  taskId: string | null;
  courseId: string | null;
  goalId: string | null;
  resourceId: string | null;
  plannedMinutes: number;
  actualMinutes: number | null;
  completionStatus: PlanItemResponse["completionStatus"];
  aiGenerated: boolean;
  userNote: string | null;
  createdAt: Date;
  updatedAt: Date;
  task: {
    id: string;
    title: string;
    subject: string | null;
    status: PlanItemResponse["completionStatus"];
  } | null;
  course: {
    id: string;
    name: string;
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    isProtected: boolean;
  } | null;
};

const planItemInclude = {
  task: {
    select: {
      id: true,
      title: true,
      subject: true,
      status: true,
    },
  },
  course: {
    select: {
      id: true,
      name: true,
      dayOfWeek: true,
      startTime: true,
      endTime: true,
      isProtected: true,
    },
  },
} satisfies Prisma.PlanItemInclude;

export function makePlanDateTime(date: string, time: string) {
  return new Date(`${date}T${time}:00.000Z`);
}

function nextUtcDate(date: string) {
  const value = new Date(`${date}T00:00:00.000Z`);
  value.setUTCDate(value.getUTCDate() + 1);
  return value;
}

function plannedMinutesBetween(startTime: Date, endTime: Date) {
  return Math.max(1, Math.round((endTime.getTime() - startTime.getTime()) / 60000));
}

export function buildPlanItemRangeWhere(query: PlanItemRangeQuery): Prisma.PlanItemWhereInput {
  return {
    startTime: {
      gte: new Date(`${query.from}T00:00:00.000Z`),
      lt: nextUtcDate(query.to),
    },
  };
}

export function serializePlanItem(planItem: DbPlanItem): PlanItemResponse {
  return {
    ...planItem,
    startTime: planItem.startTime.toISOString(),
    endTime: planItem.endTime.toISOString(),
    createdAt: planItem.createdAt.toISOString(),
    updatedAt: planItem.updatedAt.toISOString(),
  };
}

export function toPlanItemCreateData(input: PlanItemCreateInput): Prisma.PlanItemUncheckedCreateInput {
  const startTime = makePlanDateTime(input.date, input.startTime);
  const endTime = makePlanDateTime(input.date, input.endTime);

  return {
    title: input.title,
    startTime,
    endTime,
    taskId: input.taskId,
    courseId: input.courseId,
    goalId: input.goalId,
    resourceId: input.resourceId,
    plannedMinutes: input.plannedMinutes ?? plannedMinutesBetween(startTime, endTime),
    actualMinutes: input.actualMinutes,
    completionStatus: input.completionStatus,
    aiGenerated: input.aiGenerated,
    userNote: input.userNote,
  };
}

export function toPlanItemUpdateData(input: PlanItemUpdateInput): Prisma.PlanItemUncheckedUpdateInput {
  const data: Prisma.PlanItemUncheckedUpdateInput = {
    title: input.title,
    taskId: input.taskId,
    courseId: input.courseId,
    goalId: input.goalId,
    resourceId: input.resourceId,
    actualMinutes: input.actualMinutes,
    completionStatus: input.completionStatus,
    aiGenerated: input.aiGenerated,
    userNote: input.userNote,
    plannedMinutes: input.plannedMinutes,
  };

  if (input.date && input.startTime && input.endTime) {
    const startTime = makePlanDateTime(input.date, input.startTime);
    const endTime = makePlanDateTime(input.date, input.endTime);

    data.startTime = startTime;
    data.endTime = endTime;
    data.plannedMinutes = input.plannedMinutes ?? plannedMinutesBetween(startTime, endTime);
  }

  return data;
}

export async function getPlanItemList(input: unknown = {}) {
  const query = planItemRangeQuerySchema.parse(input);
  const planItems = await prisma.planItem.findMany({
    where: buildPlanItemRangeWhere(query),
    include: planItemInclude,
    orderBy: [{ startTime: "asc" }, { createdAt: "asc" }],
  });

  return planItemListResponseSchema.parse({
    planItems: planItems.map(serializePlanItem),
  });
}

export async function createPlanItem(input: PlanItemCreateInput) {
  const planItem = await prisma.planItem.create({
    data: toPlanItemCreateData(input),
    include: planItemInclude,
  });

  return serializePlanItem(planItem);
}

export async function updatePlanItem(id: string, input: PlanItemUpdateInput) {
  const planItem = await prisma.planItem.update({
    where: { id },
    data: toPlanItemUpdateData(input),
    include: planItemInclude,
  });

  return serializePlanItem(planItem);
}

export async function deletePlanItem(id: string) {
  await prisma.planItem.delete({
    where: { id },
  });

  return { id, deleted: true };
}
