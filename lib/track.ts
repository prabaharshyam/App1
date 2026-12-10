"use client";
/**
 * Anonymous product events (which template was downloaded, AI headshot interest).
 * Sends nothing unless NEXT_PUBLIC_POSTHOG_KEY is set. Never sends resume content.
 */
const KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY;
const HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com";

function anonId(): string {
  try {
    let id = localStorage.getItem("cvt_aid");
    if (!id) { id = crypto.randomUUID(); localStorage.setItem("cvt_aid", id); }
    return id;
  } catch { return "anon"; }
}

export function track(event: string, props: Record<string, string | number | boolean> = {}) {
  if (!KEY || typeof window === "undefined") return;
  const body = JSON.stringify({
    api_key: KEY, event, distinct_id: anonId(),
    properties: { ...props, $current_url: location.origin + location.pathname, $process_person_profile: false },
  });
  fetch(`${HOST}/i/v0/e/`, { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
}
