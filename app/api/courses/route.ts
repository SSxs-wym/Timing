import { NextResponse } from "next/server";

import { toValidationErrorResponse } from "@/lib/api-errors";
import { courseCreateSchema } from "@/lib/schemas/course";
import { createCourse, getCourseList } from "@/lib/courses";

export async function GET() {
  const response = await getCourseList();

  return NextResponse.json(response);
}

export async function POST(request: Request) {
  try {
    const input = courseCreateSchema.parse(await request.json());
    const course = await createCourse(input);

    return NextResponse.json({ course }, { status: 201 });
  } catch (error) {
    const response = toValidationErrorResponse(error);

    if (response) {
      return response;
    }

    throw error;
  }
}
