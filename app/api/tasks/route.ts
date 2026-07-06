import { NextResponse } from "next/server";

import { getTaskList } from "@/lib/tasks";

export async function GET() {
  const response = await getTaskList();

  return NextResponse.json(response);
}
