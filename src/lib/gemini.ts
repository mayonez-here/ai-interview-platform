import { GoogleGenAI, ThinkingLevel } from "@google/genai";

if (!process.env.GEMINI_API_KEY) {
  // Only warn at build/runtime start; individual routes will still fail gracefully.
  console.warn(
    "[gemini] GEMINI_API_KEY is not set. AI features will not work until it is configured."
  );
}

export const genAI = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// Free-tier friendly model. See https://ai.google.dev/gemini-api/docs/models
export const AI_MODEL = "gemini-3.6-flash";

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * True for errors worth retrying: transient server-side overload (503) or
 * rate limiting (429). Anything else (bad request, auth failure, etc.)
 * fails immediately since retrying won't help.
 */
function isRetryable(err: unknown): boolean {
  const status = (err as { status?: number })?.status;
  return status === 503 || status === 429;
}

/**
 * Calls Gemini and expects a JSON-only response. Uses Gemini's built-in
 * responseMimeType: "application/json" so the model returns clean JSON
 * without markdown fences, but we strip fences defensively anyway.
 *
 * Retries with exponential backoff on transient overload (503) or rate
 * limit (429) errors, since these are common on the free tier and usually
 * resolve within a few seconds.
 */
export async function generateJSON<T>(params: {
  system: string;
  prompt: string;
  maxTokens?: number;
}): Promise<T> {
  const maxAttempts = 4;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await genAI.models.generateContent({
        model: AI_MODEL,
        contents: params.prompt,
        config: {
          systemInstruction: params.system,
          // Gemini 3.x spends part of this budget on internal "thinking" tokens
          // before it writes the visible answer, so give real headroom or the
          // JSON gets cut off mid-string.
          maxOutputTokens: (params.maxTokens ?? 2000) + 1500,
          responseMimeType: "application/json",
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      });

      const text = response.text;
      if (!text) {
        throw new Error("No text response received from Gemini");
      }

      const cleaned = text
        .trim()
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/```\s*$/i, "");

      try {
        return JSON.parse(cleaned) as T;
      } catch (err) {
        throw new Error(
          `Failed to parse Gemini JSON response: ${(err as Error).message}\nRaw: ${cleaned.slice(0, 500)}`
        );
      }
    } catch (err) {
      lastError = err;

      if (!isRetryable(err) || attempt === maxAttempts) {
        throw err;
      }

      // Exponential backoff: ~1s, 2s, 4s, with a little jitter so parallel
      // requests don't all retry at exactly the same moment.
      const delay = 2 ** (attempt - 1) * 1000 + Math.random() * 300;
      console.warn(
        `[gemini] Attempt ${attempt} failed (${(err as { status?: number })?.status ?? "unknown"}), retrying in ${Math.round(delay)}ms…`
      );
      await sleep(delay);
    }
  }

  // Unreachable, but keeps TypeScript happy.
  throw lastError;
}