import { NextResponse } from "next/server";

import { toValidationErrorResponse } from "@/lib/api-errors";
import { buildScheduleResponse } from "@/lib/schedule-service";
import { scheduleRequestSchema } from "@/lib/schemas/schedule";

export async function POST(request: Request) {
  try {
    const input = scheduleRequestSchema.parse(await request.json());
    const date = input.date ?? new Date().toISOString().slice(0, 10);
    const response = await buildScheduleResponse({
      date,
      mode: input.mode,
      replaceExistingGenerated: input.replaceExistingGenerated,
    });

    return NextResponse.json(response, { status: input.mode === "commit" ? 201 : 200 });
  } catch (error) {
    const response = toValidationErrorResponse(error);

    if (response) {
      return response;
    }

    throw error;
  }
}
