import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";

import { toValidationErrorResponse } from "@/lib/api-errors";
import { deletePlanItem, updatePlanItem } from "@/lib/plan-items";
import { planItemUpdateSchema } from "@/lib/schemas/plan-item";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

function toPlanItemErrorResponse(error: unknown) {
  const validationResponse = toValidationErrorResponse(error);

  if (validationResponse) {
    return validationResponse;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
    return NextResponse.json({ error: "Plan item not found." }, { status: 404 });
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
    return NextResponse.json(
      { error: "Plan item references a task, course, goal, or resource that does not exist." },
      { status: 409 },
    );
  }

  throw error;
}

export async function PATCH(request: Request, context: RouteContext) {
  const { id } = await context.params;

  try {
    const input = planItemUpdateSchema.parse(await request.json());
    const planItem = await updatePlanItem(id, input);
    return NextResponse.json({ planItem });
  } catch (error) {
    return toPlanItemErrorResponse(error);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id } = await context.params;

  try {
    const result = await deletePlanItem(id);
    return NextResponse.json(result);
  } catch (error) {
    return toPlanItemErrorResponse(error);
  }
}
