import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function toValidationErrorResponse(error: unknown) {
  if (!(error instanceof ZodError)) {
    return null;
  }

  return NextResponse.json(
    {
      error: "Invalid request.",
      issues: error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    },
    { status: 400 },
  );
}
