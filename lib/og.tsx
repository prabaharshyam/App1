import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

const LOGO = `data:image/svg+xml;base64,${Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#2B1A3F"/><g transform="translate(6.4 6.4) scale(.8)"><rect x="12" y="6" width="40" height="52" rx="4" fill="#F5EFE4"/><rect x="20.3" y="22" width="3.4" height="29" rx="1.7" fill="#2B1A3F"/><rect x="17" y="40.5" width="10" height="7" rx="3.5" fill="#2B1A3F"/><rect x="30.3" y="22" width="3.4" height="29" rx="1.7" fill="#2B1A3F"/><rect x="27" y="33.5" width="10" height="7" rx="3.5" fill="#2B1A3F"/><rect x="40.3" y="22" width="3.4" height="29" rx="1.7" fill="#2B1A3F"/><rect x="37" y="26.5" width="10" height="7" rx="3.5" fill="#2B1A3F"/><path d="M37.5 6h9v14l-4.5-3.6-4.5 3.6z" fill="#D4AE5E"/></g></svg>').toString("base64")}`;

/** The link preview shown when a page is shared on WhatsApp, LinkedIn, X etc. */
export async function ogImage(title: string, subtitle: string) {
  const dir = join(process.cwd(), "lib/og-fonts");
  const [display, body, brand] = await Promise.all([readFile(join(dir, "cabinet-grotesk-800.ttf")), readFile(join(dir, "general-sans-500.ttf")), readFile(join(dir, "zodiak-700.ttf"))]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "72px 80px", background: "linear-gradient(135deg, #ffffff 0%, #efeaf4 100%)", color: "#0b1220", fontFamily: "General Sans" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={LOGO} width={64} height={64} alt="" />
          <div style={{ fontFamily: "Zodiak", fontSize: 44 }}>CV Tweak</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ fontFamily: "Cabinet Grotesk", fontSize: title.length > 40 ? 66 : 80, letterSpacing: -2, lineHeight: 1.05, maxWidth: 1000 }}>{title}</div>
          <div style={{ fontSize: 32, color: "#3b4660", maxWidth: 980, lineHeight: 1.3 }}>{subtitle}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 28, color: "#2b1a3f" }}>cvtweak.in · Free for job seekers in India</div>
      </div>
    ),
    { ...OG_SIZE, fonts: [{ name: "Cabinet Grotesk", data: display, weight: 800 }, { name: "General Sans", data: body, weight: 500 }, { name: "Zodiak", data: brand, weight: 700 }] },
  );
}
