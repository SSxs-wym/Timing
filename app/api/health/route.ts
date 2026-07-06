import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { healthResponseSchema } from "@/lib/schemas/health";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;

    return NextResponse.json(
      healthResponseSchema.parse({
        status: "ok",
        database: "connected",
        timestamp: new Date().toISOString(),
      }),
    );
  } catch {
    return NextResponse.json(
      healthResponseSchema.parse({
        status: "error",
        database: "disconnected",
        timestamp: new Date().toISOString(),
      }),
      { status: 503 },
    );
  }
}
