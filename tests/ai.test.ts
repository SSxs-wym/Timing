import { describe, expect, it } from "vitest";

import {
  buildOpenAiResponsesRequest,
  extractResponseText,
  getOpenAiConfig,
  OpenAiConfigurationError,
} from "@/lib/ai";

describe("ai adapter", () => {
  it("throws a clear error when no API key is configured", () => {
    expect(() => getOpenAiConfig({})).toThrow(OpenAiConfigurationError);
  });

  it("builds a Responses API JSON schema request", () => {
    const request = buildOpenAiResponsesRequest({
      model: "gpt-5.5",
      instructions: "Return JSON only.",
      input: "Create a task.",
      schemaName: "task_draft",
      schema: {
        type: "object",
        additionalProperties: false,
        properties: { title: { type: "string" } },
        required: ["title"],
      },
    });

    expect(request).toMatchObject({
      model: "gpt-5.5",
      input: [
        { role: "system", content: "Return JSON only." },
        { role: "user", content: "Create a task." },
      ],
      text: {
        format: {
          type: "json_schema",
          name: "task_draft",
          strict: true,
        },
      },
    });
  });

  it("extracts text from Responses API output", () => {
    expect(
      extractResponseText({
        output: [
          {
            content: [
              {
                type: "output_text",
                text: "{\"ok\":true}",
              },
            ],
          },
        ],
      }),
    ).toBe("{\"ok\":true}");
  });
});
