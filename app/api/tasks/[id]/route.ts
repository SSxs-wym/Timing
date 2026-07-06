import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";

import { taskUpdateSchema } from "@/lib/schemas/task";
import { deleteTask, updateTask } from "@/lib/tasks";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

function toTaskErrorResponse(error: unknown) {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
    return NextResponse.json({ error: "Task not found." }, { status: 404 });
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
    return NextResponse.json(
      { error: "Task cannot be deleted because related data still references it." },
      { status: 409 },
    );
  }

  throw error;
}

export async function PATCH(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const input = taskUpdateSchema.parse(await request.json());

  try {
    const task = await updateTask(id, input);
    return NextResponse.json({ task });
  } catch (error) {
    return toTaskErrorResponse(error);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id } = await context.params;

  try {
    const result = await deleteTask(id);
    return NextResponse.json(result);
  } catch (error) {
    return toTaskErrorResponse(error);
  }
}
