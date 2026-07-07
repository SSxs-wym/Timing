import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";

import { toValidationErrorResponse } from "@/lib/api-errors";
import { createFocusRecord, getFocusRecordList } from "@/lib/focus-records";
import { focusRecordCreateSchema, focusRecordQuerySchema } from "@/lib/schemas/focus-record";

function toFocusRecordErrorResponse(error: unknown) {
  const validationResponse = toValidationErrorResponse(error);

  if (validationResponse) {
    return validationResponse;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
    return NextResponse.json(
      { error: "Focus record references a task that does not exist." },
      { status: 409 },
    );
  }

  throw error;
}

export async function GET(request: Request) {
  try {
    const params = Object.fromEntries(new URL(request.url).searchParams.entries());
    const query = focusRecordQuerySchema.parse(params);
    const response = await getFocusRecordList(query);

    return NextResponse.json(response);
  } catch (error) {
    return toFocusRecordErrorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const input = focusRecordCreateSchema.parse(await request.json());
    const focusRecord = await createFocusRecord(input);

    return NextResponse.json({ focusRecord }, { status: 201 });
  } catch (error) {
    return toFocusRecordErrorResponse(error);
  }
}
