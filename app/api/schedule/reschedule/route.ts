import { NextResponse } from "next/server";

import { toValidationErrorResponse } from "@/lib/api-errors";
import { buildScheduleResponse } from "@/lib/schedule-service";
import { scheduleRescheduleRequestSchema } from "@/lib/schemas/schedule";

export async function POST(request: Request) {
  try {
    const input = scheduleRescheduleRequestSchema.parse(await request.json());
    const date = input.date ?? new Date().toISOString().slice(0, 10);
    const response = await buildScheduleResponse({
      date,
      mode: input.mode,
      replaceExistingGenerated: input.mode === "commit",
      rescheduleWindow: {
        availableFrom: input.availableFrom,
        availableUntil: input.availableUntil,
      },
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
