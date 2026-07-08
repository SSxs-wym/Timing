import { z } from "zod";

type JsonSchema = {
  type: string;
  additionalProperties?: boolean;
  properties?: Record<string, unknown>;
  required?: string[];
  items?: unknown;
};

type BuildOpenAiResponsesRequestInput = {
  model: string;
  instructions: string;
  input: string;
  schemaName: string;
  schema: JsonSchema;
};

type OpenAiConfig = {
  apiKey: string;
  model: string;
};

export class OpenAiConfigurationError extends Error {
  constructor(message = "OPENAI_API_KEY is not configured.") {
    super(message);
    this.name = "OpenAiConfigurationError";
  }
}

export class OpenAiResponseError extends Error {
  constructor(message = "OpenAI response did not include valid JSON output.") {
    super(message);
    this.name = "OpenAiResponseError";
  }
}

export function getOpenAiConfig(env: NodeJS.ProcessEnv = process.env): OpenAiConfig {
  const apiKey = env.OPENAI_API_KEY?.trim();

  if (!apiKey) {
    throw new OpenAiConfigurationError();
  }

  return {
    apiKey,
    model: env.OPENAI_MODEL?.trim() || "gpt-5.5",
  };
}

export function buildOpenAiResponsesRequest({
  input,
  instructions,
  model,
  schema,
  schemaName,
}: BuildOpenAiResponsesRequestInput) {
  return {
    model,
    input: [
      {
        role: "system",
        content: instructions,
      },
      {
        role: "user",
        content: input,
      },
    ],
    text: {
      format: {
        type: "json_schema",
        name: schemaName,
        schema,
        strict: true,
      },
    },
  };
}

export function extractResponseText(response: unknown): string {
  if (isRecord(response) && typeof response.output_text === "string") {
    return response.output_text;
  }

  if (!isRecord(response) || !Array.isArray(response.output)) {
    throw new OpenAiResponseError();
  }

  for (const outputItem of response.output) {
    if (!isRecord(outputItem) || !Array.isArray(outputItem.content)) {
      continue;
    }

    for (const contentItem of outputItem.content) {
      if (isRecord(contentItem) && typeof contentItem.text === "string") {
        return contentItem.text;
      }
    }
  }

  throw new OpenAiResponseError();
}

export async function generateStructuredJson<T>({
  input,
  instructions,
  schema,
  schemaName,
  validator,
}: {
  input: string;
  instructions: string;
  schemaName: string;
  schema: JsonSchema;
  validator: z.ZodType<T>;
}): Promise<T> {
  const config = getOpenAiConfig();
  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(
      buildOpenAiResponsesRequest({
        model: config.model,
        instructions,
        input,
        schemaName,
        schema,
      }),
    ),
  });

  if (!response.ok) {
    throw new OpenAiResponseError(`OpenAI request failed with status ${response.status}.`);
  }

  const raw = extractResponseText(await response.json());
  return validator.parse(JSON.parse(raw));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
