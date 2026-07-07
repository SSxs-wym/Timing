import { NextResponse } from "next/server";

import { toValidationErrorResponse } from "@/lib/api-errors";
import { createGoal, getGoalList } from "@/lib/goals";
import { goalCreateSchema } from "@/lib/schemas/goal";

export async function GET() {
  const response = await getGoalList();

  return NextResponse.json(response);
}

export async function POST(request: Request) {
  try {
    const input = goalCreateSchema.parse(await request.json());
    const goal = await createGoal(input);

    return NextResponse.json({ goal }, { status: 201 });
  } catch (error) {
    const response = toValidationErrorResponse(error);

    if (response) {
      return response;
    }

    throw error;
  }
}
