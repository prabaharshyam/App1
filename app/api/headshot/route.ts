import { NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "node:crypto";
import { FAL_MODELS, STYLES, headshotPrompt, type ModelInfo } from "@/lib/headshot";

export const runtime = "nodejs";
export const maxDuration = 180;

/* Private test lab. Locked unless HEADSHOT_LAB_PASSWORD is set; photos are never stored. */
const sha = (s: string) => createHash("sha256").update(s).digest();
function passwordOk(given: unknown): boolean {
  const want = process.env.HEADSHOT_LAB_PASSWORD;
  if (!want || typeof given !== "string") return false;
  return timingSafeEqual(sha(given), sha(want));
}

const GEMINI = "https://generativelanguage.googleapis.com/v1beta";
const MAX_PHOTOS = 3;
const MAX_PHOTO_CHARS = 1_400_000; // about 1 MB of JPEG as a data URL
const GOOGLE_ID = /^gemini-[a-z0-9.\-]*image[a-z0-9.\-]*$/;

type Fail = { error: string; status: number };

/* Ask Google which image models this key can use, so the lab never guesses model names. */
async function googleModels(): Promise<ModelInfo[]> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return [];
  const res = await fetch(`${GEMINI}/models?pageSize=1000`, { headers: { "x-goog-api-key": key }, signal: AbortSignal.timeout(15_000) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) { console.error("gemini models error", res.status, JSON.stringify(data).slice(0, 300)); return []; }
  type M = { name: string; displayName?: string; supportedGenerationMethods?: string[] };
  return ((data.models ?? []) as M[])
    .map(m => ({ id: m.name.replace(/^models\//, ""), m }))
    .filter(({ id, m }) => GOOGLE_ID.test(id) && m.supportedGenerationMethods?.includes("generateContent"))
    .map(({ id, m }) => ({ key: `google:${id}`, name: m.displayName || id, maker: "Google" }));
}

function falModels(): ModelInfo[] {
  if (!process.env.FAL_KEY) return [];
  return Object.entries(FAL_MODELS).map(([k, m]) => ({ key: `fal:${k}`, name: m.name, maker: `${m.maker} via fal`, approxInr: m.approxInr }));
}

async function runGoogle(model: string, prompt: string, photos: string[]): Promise<{ image: string } | Fail> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return { error: "GEMINI_API_KEY is not set.", status: 503 };
  const parts = [
    ...photos.map(p => { const [head, data] = p.split(","); return { inline_data: { mime_type: head.slice(5, head.indexOf(";")), data } }; }),
    { text: prompt },
  ];
  const res = await fetch(`${GEMINI}/models/${model}:generateContent`, {
    method: "POST",
    headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
    body: JSON.stringify({ contents: [{ role: "user", parts }], generationConfig: { responseModalities: ["TEXT", "IMAGE"], imageConfig: { aspectRatio: "4:5" } } }),
    signal: AbortSignal.timeout(170_000),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) return { error: `Google refused this request (${res.status}): ${data?.error?.message ?? "unknown error"}`, status: 502 };
  type Part = { text?: string; inlineData?: { mimeType: string; data: string }; inline_data?: { mime_type: string; data: string } };
  const cand = data.candidates?.[0];
  const out: Part[] = cand?.content?.parts ?? [];
  const img = out.map(p => p.inlineData ? { mime: p.inlineData.mimeType, data: p.inlineData.data } : p.inline_data ? { mime: p.inline_data.mime_type, data: p.inline_data.data } : null).find(Boolean);
  if (img) return { image: `data:${img.mime};base64,${img.data}` };
  const why = data.promptFeedback?.blockReason || cand?.finishReason || "no image returned";
  const said = out.map(p => p.text).filter(Boolean).join(" ").slice(0, 200);
  return { error: `Google returned no image (${why})${said ? `: ${said}` : ""}`, status: 502 };
}

async function runFal(k: string, prompt: string, photos: string[]): Promise<{ image: string } | Fail> {
  const key = process.env.FAL_KEY;
  const m = FAL_MODELS[k];
  if (!key || !m) return { error: "That fal model is not available.", status: 400 };
  const res = await fetch(`https://fal.run/${m.id}`, {
    method: "POST",
    headers: { Authorization: `Key ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify(m.body(prompt, photos)),
    signal: AbortSignal.timeout(170_000),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.images?.[0]?.url) {
    const detail = typeof data.detail === "string" ? data.detail : JSON.stringify(data.detail ?? data).slice(0, 300);
    return { error: `fal refused this request (${res.status}): ${detail}`, status: 502 };
  }
  return { image: data.images[0].url as string };
}

export async function POST(req: Request) {
  let body: { password?: unknown; action?: unknown; photos?: unknown; style?: unknown; model?: unknown };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Bad request." }, { status: 400 }); }

  if (!process.env.HEADSHOT_LAB_PASSWORD) return NextResponse.json({ error: "The headshot lab is locked: no password has been set up yet." }, { status: 503 });
  if (!passwordOk(body.password)) return NextResponse.json({ error: "Wrong password." }, { status: 401 });

  if (body.action === "models") {
    const google = await googleModels().catch(e => { console.error("gemini models", e); return [] as ModelInfo[]; });
    return NextResponse.json({ models: [...google, ...falModels()] });
  }

  const model = typeof body.model === "string" ? body.model : "";
  const style = typeof body.style === "string" && STYLES[body.style] ? body.style : null;
  const photos = Array.isArray(body.photos) ? body.photos : [];
  if (!style) return NextResponse.json({ error: "Pick a style." }, { status: 400 });
  if (photos.length < 1 || photos.length > MAX_PHOTOS || !photos.every(p => typeof p === "string" && /^data:image\/(jpeg|png|webp);base64,/.test(p) && p.length <= MAX_PHOTO_CHARS)) {
    return NextResponse.json({ error: `Add 1 to ${MAX_PHOTOS} photos (JPEG or PNG).` }, { status: 400 });
  }

  const [provider, id] = [model.slice(0, model.indexOf(":")), model.slice(model.indexOf(":") + 1)];
  const prompt = headshotPrompt(style);
  const started = Date.now();
  try {
    const out = provider === "google" && GOOGLE_ID.test(id) ? await runGoogle(id, prompt, photos as string[])
      : provider === "fal" ? await runFal(id, prompt, photos as string[])
      : { error: "Unknown model.", status: 400 };
    if ("error" in out) {
      console.error("headshot error", model, out.error);
      return NextResponse.json({ error: out.error }, { status: out.status });
    }
    return NextResponse.json({ image: out.image, seconds: Math.round((Date.now() - started) / 1000) });
  } catch (e) {
    console.error("headshot error", model, e);
    return NextResponse.json({ error: "The image service took too long or could not be reached. Try again." }, { status: 504 });
  }
}
