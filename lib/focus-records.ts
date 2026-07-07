import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import {
  focusRecordListResponseSchema,
  focusRecordQuerySchema,
  type FocusRecordCreateInput,
  type FocusRecordRangeQuery,
  type FocusRecordResponse,
  type FocusSummary,
} from "@/lib/schemas/focus-record";

type DbFocusRecord = {
  id: string;
  taskId: string | null;
  startTime: Date;
  endTime: Date;
  durationMinutes: number;
  mode: FocusRecordResponse["mode"];
  completionNote: string | null;
  createdAt: Date;
  task: {
    id: string;
    title: string;
    subject: string | null;
    status: FocusRecordResponse["task"] extends infer Task
      ? Task extends { status: infer Status }
        ? Status
        : never
      : never;
  } | null;
};

const focusRecordInclude = {
  task: {
    select: {
      id: true,
      title: true,
      subject: true,
      status: true,
    },
  },
} satisfies Prisma.FocusRecordInclude;

function nextUtcDate(date: string) {
  const value = new Date(`${date}T00:00:00.000Z`);
  value.setUTCDate(value.getUTCDate() + 1);
  return value;
}

export function buildFocusRecordRangeWhere(
  query: FocusRecordRangeQuery,
): Prisma.FocusRecordWhereInput {
  return {
    startTime: {
      gte: new Date(`${query.from}T00:00:00.000Z`),
      lt: nextUtcDate(query.to),
    },
  };
}

export function serializeFocusRecord(record: DbFocusRecord): FocusRecordResponse {
  return {
    ...record,
    startTime: record.startTime.toISOString(),
    endTime: record.endTime.toISOString(),
    createdAt: record.createdAt.toISOString(),
  };
}

export function getFocusSummary(records: FocusRecordResponse[]): FocusSummary {
  return {
    totalMinutes: records.reduce((total, record) => total + record.durationMinutes, 0),
    sessionCount: records.length,
    focusTimerCount: records.filter((record) => record.mode === "FOCUS_TIMER").length,
    pomodoroCount: records.filter((record) => record.mode === "POMODORO").length,
    boundTaskCount: records.filter((record) => record.taskId !== null).length,
  };
}

export function toFocusRecordCreateData(
  input: FocusRecordCreateInput,
): Prisma.FocusRecordUncheckedCreateInput {
  return {
    taskId: input.taskId,
    startTime: new Date(input.startTime),
    endTime: new Date(input.endTime),
    durationMinutes: input.durationMinutes,
    mode: input.mode,
    completionNote: input.completionNote,
  };
}

export async function getFocusRecordList(input: unknown = {}) {
  const query = focusRecordQuerySchema.parse(input);
  const records = await prisma.focusRecord.findMany({
    where: buildFocusRecordRangeWhere(query),
    include: focusRecordInclude,
    orderBy: [{ startTime: "desc" }, { createdAt: "desc" }],
  });
  const focusRecords = records.map(serializeFocusRecord);

  return focusRecordListResponseSchema.parse({
    focusRecords,
    summary: getFocusSummary(focusRecords),
  });
}

export async function createFocusRecord(input: FocusRecordCreateInput) {
  const record = await prisma.focusRecord.create({
    data: toFocusRecordCreateData(input),
    include: focusRecordInclude,
  });

  return serializeFocusRecord(record);
}
