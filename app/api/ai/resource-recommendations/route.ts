import { NextResponse } from "next/server";

import { OpenAiConfigurationError, OpenAiResponseError } from "@/lib/ai";
import { generateResourceRecommendations } from "@/lib/ai-prompts";
import { toValidationErrorResponse } from "@/lib/api-errors";
import { prisma } from "@/lib/prisma";
import { aiResourceRecommendationRequestSchema } from "@/lib/schemas/ai";

export async function POST(request: Request) {
  try {
    const input = aiResourceRecommendationRequestSchema.parse(await request.json());
    const goal = input.goalId
      ? await prisma.goal.findUnique({
          where: { id: input.goalId },
          select: {
            name: true,
            targetOutcome: true,
            relatedSubjects: true,
            weakAreas: true,
          },
        })
      : null;

    return NextResponse.json(
      await generateResourceRecommendations(
        JSON.stringify({
          subject: input.subject ?? null,
          goal,
        }),
      ),
    );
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
