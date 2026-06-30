import {
  GoogleGenAI,
  type GenerateContentParameters,
  type GenerateContentResponse,
} from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

/** true → ნამდვილი Gemini; false → mock-რეჟიმი (გასაღების გარეშე dev ტესტი) */
export const AI_ENABLED = Boolean(apiKey && apiKey.trim().length > 0);

export const gemini = AI_ENABLED ? new GoogleGenAI({ apiKey }) : null;

export const VISION_MODEL = process.env.VISION_MODEL ?? "gemini-2.5-flash";
export const NARRATIVE_MODEL = process.env.NARRATIVE_MODEL ?? "gemini-2.5-flash";
export const GRAMMAR_MODEL = process.env.GRAMMAR_MODEL ?? "gemini-2.5-flash";

const MAX_RETRIES = 6;
const BASE_DELAY_MS = 5000;

/**
 * generateContent wrapper:
 * - thinking გამორთულია (thinkingBudget: 0) — ტოკენების ეკონომია + rate limit
 * - 503/429 შეცდომებზე ავტომატურად იმეორებს exponential backoff-ით
 */
export async function generateWithRetry(
  params: GenerateContentParameters,
): Promise<GenerateContentResponse> {
  if (!gemini) throw new Error("Gemini client not initialized");

  // thinking გამოვრთოთ თუ caller-მა არ გადააწერა
  const config = params.config ?? {};
  if (!config.thinkingConfig) {
    config.thinkingConfig = { thinkingBudget: 0 };
  }
  const finalParams = { ...params, config };

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      return await gemini.models.generateContent(finalParams);
    } catch (err: unknown) {
      const status = (err as { status?: number }).status;
      const retryable = status === 503 || status === 429;
      if (!retryable || attempt === MAX_RETRIES) throw err;
      const delay = BASE_DELAY_MS * Math.pow(2, attempt);
      await new Promise((r) => setTimeout(r, delay));
    }
  }
  throw new Error("unreachable");
}
