import { NextResponse } from "next/server";

import { taskCreateSchema, taskListQuerySchema } from "@/lib/schemas/task";
import { createTask, getTaskList } from "@/lib/tasks";

export async function GET(request: Request) {
  const params = Object.fromEntries(new URL(request.url).searchParams.entries());
  const query = taskListQuerySchema.parse(params);
  const response = await getTaskList(query);

  return NextResponse.json(response);
}

export async function POST(request: Request) {
  const input = taskCreateSchema.parse(await request.json());
  const task = await createTask(input);

  return NextResponse.json({ task }, { status: 201 });
}
