import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";

import { toValidationErrorResponse } from "@/lib/api-errors";
import { courseUpdateSchema } from "@/lib/schemas/course";
import { deleteCourse, updateCourse } from "@/lib/courses";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

function toCourseErrorResponse(error: unknown) {
  const validationResponse = toValidationErrorResponse(error);

  if (validationResponse) {
    return validationResponse;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
    return NextResponse.json({ error: "Course not found." }, { status: 404 });
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
    return NextResponse.json(
      { error: "Course cannot be deleted because related data still references it." },
      { status: 409 },
    );
  }

  throw error;
}

export async function PATCH(request: Request, context: RouteContext) {
  const { id } = await context.params;

  try {
    const input = courseUpdateSchema.parse(await request.json());
    const course = await updateCourse(id, input);
    return NextResponse.json({ course });
  } catch (error) {
    return toCourseErrorResponse(error);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id } = await context.params;

  try {
    const result = await deleteCourse(id);
    return NextResponse.json(result);
  } catch (error) {
    return toCourseErrorResponse(error);
  }
}
