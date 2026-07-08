import { NextResponse } from "next/server";

import { getDailyReports } from "@/lib/reports";

export async function GET() {
  return NextResponse.json(await getDailyReports());
}
