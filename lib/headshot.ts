/* AI headshot settings shared by the lab page and the API route. */

/* Models are listed as "fal:<key>" or "google:<gemini model id>". Google's list is read live from the API. */
export type ModelInfo = { key: string; name: string; maker: string; approxInr?: number };

export type HeadshotModel = {
  id: string;            // fal endpoint
  name: string;
  maker: string;
  approxInr: number;     // rough cost per image, for the lab only
  body: (prompt: string, images: string[]) => Record<string, unknown>;
};

/* sync_mode returns images inline and keeps them out of fal's request history (privacy). */
export const FAL_MODELS: Record<string, HeadshotModel> = {
  seedream: {
    id: "bytedance/seedream/v5.5/edit", name: "Seedream 5.5", maker: "ByteDance", approxInr: 4,
    body: (prompt, image_urls) => ({ prompt, image_urls, image_size: { width: 1024, height: 1280 }, num_images: 1, output_format: "jpeg", sync_mode: true }),
  },
  nano: {
    id: "google/nano-banana-2.1/edit", name: "Nano Banana 2.1", maker: "Google", approxInr: 5,
    body: (prompt, image_urls) => ({ prompt, image_urls, resolution: "1K", aspect_ratio: "4:5", num_images: 1, output_format: "jpeg", sync_mode: true }),
  },
  gpt: {
    id: "openai/gpt-image-2.6/sunburst/edit", name: "GPT Image 2.6", maker: "OpenAI", approxInr: 12,
    body: (prompt, image_urls) => ({ prompt, image_urls, quality: "medium", image_size: "portrait_4_3", num_images: 1, output_format: "jpeg", sync_mode: true }),
  },
};

export const STYLES: Record<string, { name: string; scene: string }> = {
  studio: {
    name: "Studio grey",
    scene: "a plain soft mid-grey studio backdrop with gentle falloff. Smart formal business attire that suits the person, such as a well-fitted dark blazer over a plain shirt or blouse. Soft, flattering key light from the front-left and a subtle fill light",
  },
  white: {
    name: "Clean white (Naukri)",
    scene: "a clean, evenly lit pure white background, like a premium passport-style studio photo but more relaxed. Smart formal business attire that suits the person. Even, soft front lighting with no harsh shadows",
  },
  office: {
    name: "Modern office",
    scene: "a modern, bright office interior softly blurred behind them (shallow depth of field). Smart business-casual attire that suits the person. Natural window light from the side",
  },
  outdoor: {
    name: "Outdoor daylight",
    scene: "an outdoor setting with soft, out-of-focus greenery and buildings behind them. Smart-casual attire that suits the person. Soft natural daylight, slightly overcast",
  },
};

export function headshotPrompt(style: string): string {
  const s = STYLES[style] ?? STYLES.studio;
  return [
    "Create a professional, photorealistic headshot of the person in the reference photo(s), suitable for LinkedIn and a resume.",
    "Identity is the top priority: keep the person's face exactly the same, with the same face shape, eyes, nose, lips, eyebrows, ears, hairline, hair texture, facial hair, age, and any glasses, bindi, turban, hijab, or other religious or cultural items they wear.",
    "Keep their natural skin tone exactly as it is. Do not lighten, whiten, or change the skin colour, and do not slim or reshape the face.",
    "Keep natural skin texture with visible pores; no plastic, airbrushed, or beauty-filter look. Tidy, natural hair.",
    `Head-and-shoulders framing, facing the camera or turned slightly, with a confident, warm, approachable expression. Setting: ${s.scene}.`,
    "Shot on a full-frame camera with an 85mm lens, sharp focus on the eyes, true-to-life colours. No text, logos, or watermarks.",
  ].join(" ");
}
