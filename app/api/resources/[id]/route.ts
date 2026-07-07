import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";

import { toValidationErrorResponse } from "@/lib/api-errors";
import { deleteResource, updateResource } from "@/lib/resources";
import { resourceUpdateSchema } from "@/lib/schemas/resource";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

function toResourceErrorResponse(error: unknown) {
  const validationResponse = toValidationErrorResponse(error);

  if (validationResponse) {
    return validationResponse;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
    return NextResponse.json({ error: "Resource not found." }, { status: 404 });
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
    return NextResponse.json(
      { error: "Resource cannot be changed because related data still references it." },
      { status: 409 },
    );
  }

  throw error;
}

export async function PATCH(request: Request, context: RouteContext) {
  const { id } = await context.params;

  try {
    const input = resourceUpdateSchema.parse(await request.json());
    const resource = await updateResource(id, input);
    return NextResponse.json({ resource });
  } catch (error) {
    return toResourceErrorResponse(error);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id } = await context.params;

  try {
    const result = await deleteResource(id);
    return NextResponse.json(result);
  } catch (error) {
    return toResourceErrorResponse(error);
  }
}
