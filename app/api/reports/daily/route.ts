import { NextResponse } from "next/server";

import { OpenAiConfigurationError, OpenAiResponseError } from "@/lib/ai";
import { generateDailySuggestions } from "@/lib/ai-prompts";
import { toValidationErrorResponse } from "@/lib/api-errors";
import { buildDailyReportAiInput, upsertDailyReport } from "@/lib/reports";
import { dailyReportCreateSchema } from "@/lib/schemas/report";

export async function POST(request: Request) {
  try {
    const input = dailyReportCreateSchema.parse(await request.json());
    const suggestion = await generateDailySuggestions(await buildDailyReportAiInput(input));
    const report = await upsertDailyReport(input, suggestion.suggestionsForTomorrow);

    return NextResponse.json({ report }, { status: 201 });
  } catch (error) {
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
}
