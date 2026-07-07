import { NextResponse } from "next/server";

import { toValidationErrorResponse } from "@/lib/api-errors";
import { getPreference, updatePreference } from "@/lib/preferences";
import { preferenceGetResponseSchema, preferenceUpdateSchema } from "@/lib/schemas/preference";

export async function GET() {
  const preference = await getPreference();

  return NextResponse.json(preferenceGetResponseSchema.parse({ preference }));
}

export async function PATCH(request: Request) {
  try {
    const input = preferenceUpdateSchema.parse(await request.json());
    const preference = await updatePreference(input);

    return NextResponse.json(preferenceGetResponseSchema.parse({ preference }));
  } catch (error) {
    const response = toValidationErrorResponse(error);

    if (response) {
      return response;
    }

    throw error;
  }
}
