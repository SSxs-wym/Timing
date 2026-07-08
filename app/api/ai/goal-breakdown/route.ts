import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";

import { OpenAiConfigurationError, OpenAiResponseError } from "@/lib/ai";
import { generateGoalBreakdown } from "@/lib/ai-prompts";
import { toValidationErrorResponse } from "@/lib/api-errors";
import { prisma } from "@/lib/prisma";
import { aiGoalIdSchema } from "@/lib/schemas/ai";

export async function POST(request: Request) {
  try {
    const input = aiGoalIdSchema.parse(await request.json());
    const goal = await prisma.goal.findUniqueOrThrow({
      where: { id: input.goalId },
    });

    return NextResponse.json(
      await generateGoalBreakdown(
        JSON.stringify({
          name: goal.name,
          type: goal.type,
          deadline: goal.deadline?.toISOString() ?? null,
          currentLevel: goal.currentLevel,
          targetOutcome: goal.targetOutcome,
          dailyAvailableMinutes: goal.dailyAvailableMinutes,
          relatedSubjects: goal.relatedSubjects,
          weakAreas: goal.weakAreas,
        }),
      ),
    );
  } catch (error) {
    const validationResponse = toValidationErrorResponse(error);

    if (validationResponse) {
      return validationResponse;
    }

    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return NextResponse.json({ error: "Goal not found." }, { status: 404 });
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
