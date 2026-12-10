import { NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "node:crypto";
import { MODELS, STYLES, headshotPrompt } from "@/lib/headshot";

export const runtime = "nodejs";
export const maxDuration = 180;

/* Private test lab. Locked unless HEADSHOT_LAB_PASSWORD is set; photos are never stored. */
const sha = (s: string) => createHash("sha256").update(s).digest();
function passwordOk(given: unknown): boolean {
  const want = process.env.HEADSHOT_LAB_PASSWORD;
  if (!want || typeof given !== "string") return false;
  return timingSafeEqual(sha(given), sha(want));
}

const MAX_PHOTOS = 3;
const MAX_PHOTO_CHARS = 1_400_000; // about 1 MB of JPEG as a data URL

export async function POST(req: Request) {
  let body: { password?: unknown; photos?: unknown; style?: unknown; model?: unknown };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Bad request." }, { status: 400 }); }

  if (!process.env.HEADSHOT_LAB_PASSWORD) return NextResponse.json({ error: "The headshot lab is locked: no password has been set up yet." }, { status: 503 });
  if (!passwordOk(body.password)) return NextResponse.json({ error: "Wrong password." }, { status: 401 });

  const key = process.env.FAL_KEY;
  if (!key) return NextResponse.json({ error: "FAL_KEY is not set." }, { status: 503 });

  const model = typeof body.model === "string" ? MODELS[body.model] : undefined;
  const style = typeof body.style === "string" && STYLES[body.style] ? body.style : null;
  const photos = Array.isArray(body.photos) ? body.photos : [];
  if (!model || !style) return NextResponse.json({ error: "Pick a model and a style." }, { status: 400 });
  if (photos.length < 1 || photos.length > MAX_PHOTOS || !photos.every(p => typeof p === "string" && /^data:image\/(jpeg|png|webp);base64,/.test(p) && p.length <= MAX_PHOTO_CHARS)) {
    return NextResponse.json({ error: `Add 1 to ${MAX_PHOTOS} photos (JPEG or PNG).` }, { status: 400 });
  }

  const started = Date.now();
  try {
    const res = await fetch(`https://fal.run/${model.id}`, {
      method: "POST",
      headers: { Authorization: `Key ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify(model.body(headshotPrompt(style), photos as string[])),
      signal: AbortSignal.timeout(170_000),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !Array.isArray(data.images) || !data.images[0]?.url) {
      const detail = typeof data.detail === "string" ? data.detail : JSON.stringify(data.detail ?? data).slice(0, 300);
      console.error("headshot fal error", res.status, model.id, detail);
      return NextResponse.json({ error: `The image service refused this request (${res.status}): ${detail}` }, { status: 502 });
    }
    return NextResponse.json({ image: data.images[0].url as string, seconds: Math.round((Date.now() - started) / 1000) });
  } catch (e) {
    console.error("headshot error", model.id, e);
    return NextResponse.json({ error: "The image service took too long or could not be reached. Try again." }, { status: 504 });
  }
}
