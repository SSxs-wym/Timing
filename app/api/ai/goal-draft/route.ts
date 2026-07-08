import { NextResponse } from "next/server";

import { OpenAiConfigurationError, OpenAiResponseError } from "@/lib/ai";
import { generateGoalDraft } from "@/lib/ai-prompts";
import { toValidationErrorResponse } from "@/lib/api-errors";
import { aiTextPromptSchema } from "@/lib/schemas/ai";

export async function POST(request: Request) {
  try {
    const input = aiTextPromptSchema.parse(await request.json());
    return NextResponse.json(await generateGoalDraft(input.text));
  } catch (error) {
    return toAiErrorResponse(error);
  }
}

function toAiErrorResponse(error: unknown) {
  const validationResponse = toValidationErrorResponse(error);

  if (validationResponse) {
    return validationResponse;
  }

  if (error instanceof OpenAiConfigurationError) {
    return NextResponse.json({ error: error.message }, { status: 503 });
  }

  if (error instanceof OpenAiResponseError) {
    return NextResponse.json({ error: error.message }, { status: 502 });
  }

  throw error;
}
