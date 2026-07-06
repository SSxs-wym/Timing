import { describe, expect, it } from "vitest";

import { healthResponseSchema } from "@/lib/schemas/health";

describe("healthResponseSchema", () => {
  it("accepts a database-backed health response", () => {
    const parsed = healthResponseSchema.parse({
      status: "ok",
      database: "connected",
      timestamp: "2026-07-06T00:00:00.000Z",
    });

    expect(parsed.database).toBe("connected");
  });
});
