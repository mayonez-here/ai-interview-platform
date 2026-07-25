import Anthropic from "@anthropic-ai/sdk";

if (!process.env.ANTHROPIC_API_KEY) {
  // Only warn at build/runtime start; individual routes will still fail gracefully.
  console.warn(
    "[anthropic] ANTHROPIC_API_KEY is not set. AI features will not work until it is configured."
  );
}

export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export const AI_MODEL = "claude-sonnet-4-6";

/**
 * Calls Claude and expects a JSON-only response. Strips markdown code fences
 * defensively in case the model wraps its answer despite instructions.
 */
export async function generateJSON<T>(params: {
  system: string;
  prompt: string;
  maxTokens?: number;
}): Promise<T> {
  const response = await anthropic.messages.create({
    model: AI_MODEL,
    max_tokens: params.maxTokens ?? 2000,
    system: params.system,
    messages: [{ role: "user", content: params.prompt }],
  });

  const textBlock = response.content.find((b) => b.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("No text response received from Claude");
  }

  const cleaned = textBlock.text
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "");

  try {
    return JSON.parse(cleaned) as T;
  } catch (err) {
    throw new Error(
      `Failed to parse Claude JSON response: ${(err as Error).message}\nRaw: ${cleaned.slice(0, 500)}`
    );
  }
}
