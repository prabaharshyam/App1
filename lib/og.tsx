import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

const LOGO = `data:image/svg+xml;base64,${Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8.5" fill="#2348e0"/><g transform="translate(-0.2 0.9)" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15.1 12.2A5.9 5.9 0 1 0 15.1 21.8"/><path d="M17.4 15.6 20.4 22.6 26.6 7.8"/></g></svg>').toString("base64")}`;

/** The link preview shown when a page is shared on WhatsApp, LinkedIn, X etc. */
export async function ogImage(title: string, subtitle: string) {
  const dir = join(process.cwd(), "lib/og-fonts");
  const [display, body] = await Promise.all([readFile(join(dir, "cabinet-grotesk-800.ttf")), readFile(join(dir, "general-sans-500.ttf"))]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "72px 80px", background: "linear-gradient(135deg, #ffffff 0%, #eef2ff 100%)", color: "#0b1220", fontFamily: "General Sans" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={LOGO} width={64} height={64} alt="" />
          <div style={{ fontFamily: "Cabinet Grotesk", fontSize: 42, letterSpacing: -1 }}>CV Tweak</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ fontFamily: "Cabinet Grotesk", fontSize: title.length > 40 ? 66 : 80, letterSpacing: -2, lineHeight: 1.05, maxWidth: 1000 }}>{title}</div>
          <div style={{ fontSize: 32, color: "#3b4660", maxWidth: 980, lineHeight: 1.3 }}>{subtitle}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 28, color: "#2348e0" }}>cvtweak.in · Free for job seekers in India</div>
      </div>
    ),
    { ...OG_SIZE, fonts: [{ name: "Cabinet Grotesk", data: display, weight: 800 }, { name: "General Sans", data: body, weight: 500 }] },
  );
}
