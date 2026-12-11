import Anthropic from "@anthropic-ai/sdk";

export const MODEL = "claude-opus-5-5";

export class AiError extends Error {
  constructor(public status: number, public userMessage: string) {
    super(userMessage);
  }
}

let client: Anthropic | null = null;
function getClient(): Anthropic {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new AiError(503, "The AI isn't switched on yet. Please try again soon.");
  }
  if (!client) client = new Anthropic();
  return client;
}

type Content = Anthropic.Beta.Messages.BetaContentBlockParam[];

/**
 * One structured-JSON call to Claude.
 * - Server-side refusal fallback is on ("default" routing), so a rare safety decline
 *   is retried on a suitable model inside the same call.
 * - Output is constrained to `schema`, so the result always parses.
 */
export async function askJSON<T>(opts: {
  system: string;
  content: Content;
  schema: Record<string, unknown>;
  effort?: "low" | "medium" | "high";
  maxTokens?: number;
}): Promise<T> {
  const anthropic = getClient();
  let res: Anthropic.Beta.Messages.BetaMessage;
  try {
    res = await anthropic.beta.messages.create({
      model: MODEL,
      max_tokens: opts.maxTokens ?? 8000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: opts.system,
      output_config: {
        effort: opts.effort ?? "medium",
        format: { type: "json_schema", schema: opts.schema },
      },
      messages: [{ role: "user", content: opts.content }],
    });
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) throw new AiError(429, "We're busy right now. Please try again in a minute.");
    if (err instanceof Anthropic.BadRequestError) {
      console.error("Claude bad request:", err.message);
      if (/api key|workspace|credit balance|billing|usage limit/i.test(err.message)) throw new AiError(503, "The AI isn't available right now. Please try again soon.");
      throw new AiError(400, "We couldn't read that input. If you uploaded a PDF, try pasting the text instead.");
    }
    if (err instanceof Anthropic.AuthenticationError) {
      console.error("Claude auth failed: check ANTHROPIC_API_KEY");
      throw new AiError(503, "The AI isn't switched on yet. Please try again soon.");
    }
    if (err instanceof Anthropic.APIError) {
      console.error(`Claude API error ${err.status}:`, err.message);
      throw new AiError(502, "The AI had a hiccup. Please try again.");
    }
    throw err;
  }

  if (res.stop_reason === "refusal") throw new AiError(422, "We can't process this text. Please check it's a resume and try again.");
  if (res.stop_reason === "max_tokens") throw new AiError(422, "That's too long to process in one go. Please shorten it and try again.");

  const text = res.content
    .filter((b): b is Anthropic.Beta.Messages.BetaTextBlock => b.type === "text")
    .map((b) => b.text)
    .join("");
  try {
    return JSON.parse(text) as T;
  } catch {
    console.error("Unparseable JSON from model, length:", text.length);
    throw new AiError(502, "The AI had a hiccup. Please try again.");
  }
}

/* ---- best-effort per-instance rate limit (the Anthropic spend cap is the hard limit) ---- */
const hits = new Map<string, number[]>();
export function rateLimited(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const arr = (hits.get(key) || []).filter((t) => now - t < windowMs);
  if (arr.length >= max) {
    hits.set(key, arr);
    return true;
  }
  arr.push(now);
  hits.set(key, arr);
  if (hits.size > 5000) hits.clear();
  return false;
}

export function clientIp(req: Request): string {
  return (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
}
