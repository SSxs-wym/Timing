import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";

import { toValidationErrorResponse } from "@/lib/api-errors";
import { createResource, getResourceList } from "@/lib/resources";
import { resourceCreateSchema, resourceListQuerySchema } from "@/lib/schemas/resource";

function toResourceErrorResponse(error: unknown) {
  const validationResponse = toValidationErrorResponse(error);

  if (validationResponse) {
    return validationResponse;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
    return NextResponse.json(
      { error: "Resource references a goal that does not exist." },
      { status: 409 },
    );
  }

  throw error;
}

export async function GET(request: Request) {
  try {
    const params = Object.fromEntries(new URL(request.url).searchParams.entries());
    const query = resourceListQuerySchema.parse(params);
    const response = await getResourceList(query);

    return NextResponse.json(response);
  } catch (error) {
    return toResourceErrorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const input = resourceCreateSchema.parse(await request.json());
    const resource = await createResource(input);

    return NextResponse.json({ resource }, { status: 201 });
  } catch (error) {
    return toResourceErrorResponse(error);
  }
}
