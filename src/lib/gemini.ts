import { GoogleGenAI } from "@google/genai";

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
export const AI_MODEL = "gemini-2.5-flash";

/**
 * Calls Gemini and expects a JSON-only response. Uses Gemini's built-in
 * responseMimeType: "application/json" so the model returns clean JSON
 * without markdown fences, but we strip fences defensively anyway.
 */
export async function generateJSON<T>(params: {
  system: string;
  prompt: string;
  maxTokens?: number;
}): Promise<T> {
  const response = await genAI.models.generateContent({
    model: AI_MODEL,
    contents: params.prompt,
    config: {
      systemInstruction: params.system,
      maxOutputTokens: params.maxTokens ?? 2000,
      responseMimeType: "application/json",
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
}
