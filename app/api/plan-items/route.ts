import { NextResponse } from "next/server";

import { toValidationErrorResponse } from "@/lib/api-errors";
import { createPlanItem, getPlanItemList } from "@/lib/plan-items";
import { planItemCreateSchema, planItemRangeQuerySchema } from "@/lib/schemas/plan-item";

export async function GET(request: Request) {
  try {
    const params = Object.fromEntries(new URL(request.url).searchParams.entries());
    const query = planItemRangeQuerySchema.parse(params);
    const response = await getPlanItemList(query);

    return NextResponse.json(response);
  } catch (error) {
    const response = toValidationErrorResponse(error);

    if (response) {
      return response;
    }

    throw error;
  }
}

export async function POST(request: Request) {
  try {
    const input = planItemCreateSchema.parse(await request.json());
    const planItem = await createPlanItem(input);

    return NextResponse.json({ planItem }, { status: 201 });
  } catch (error) {
    const response = toValidationErrorResponse(error);

    if (response) {
      return response;
    }

    throw error;
  }
}
