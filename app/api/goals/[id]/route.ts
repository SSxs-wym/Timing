import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";

import { toValidationErrorResponse } from "@/lib/api-errors";
import { deleteGoal, updateGoal } from "@/lib/goals";
import { goalUpdateSchema } from "@/lib/schemas/goal";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

function toGoalErrorResponse(error: unknown) {
  const validationResponse = toValidationErrorResponse(error);

  if (validationResponse) {
    return validationResponse;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
    return NextResponse.json({ error: "Goal not found." }, { status: 404 });
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
    return NextResponse.json(
      { error: "Goal cannot be changed because related data still references it." },
      { status: 409 },
    );
  }

  throw error;
}

export async function PATCH(request: Request, context: RouteContext) {
  const { id } = await context.params;

  try {
    const input = goalUpdateSchema.parse(await request.json());
    const goal = await updateGoal(id, input);
    return NextResponse.json({ goal });
  } catch (error) {
    return toGoalErrorResponse(error);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id } = await context.params;

  try {
    const result = await deleteGoal(id);
    return NextResponse.json(result);
  } catch (error) {
    return toGoalErrorResponse(error);
  }
}
