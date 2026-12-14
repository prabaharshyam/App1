import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

// Logo lockup (mark + "cvtweak" wordmark), same drawing as components/Icons.tsx.
const LOGO = `data:image/svg+xml;base64,${Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 464.7 75.4"><g transform="scale(1.45) translate(-12 -6)"><rect x="12" y="6" width="40" height="52" rx="7" fill="#2B1A3F"/><g fill="#fff"><rect x="21.1" y="25" width="1.8" height="23" rx=".9"/><rect x="31.1" y="25" width="1.8" height="23" rx=".9"/><rect x="41.1" y="25" width="1.8" height="23" rx=".9"/><circle cx="22" cy="43" r="3.3"/><circle cx="32" cy="37" r="3.3"/><circle cx="42" cy="31" r="3.3"/></g><path d="M39 6h6v10l-3-2.4-3 2.4z" fill="#D4AE5E"/></g><g transform="translate(82.1 0)"><path fill="#7A6A8F" d="M0 50.6C0 66.3 9.8 76.7 24.8 76.7C37.7 76.7 47.3 68.8 48.8 57.3L36.5 57.3C35.2 62.7 30.9 65.7 24.8 65.7C17 65.7 12.2 59.9 12.2 50.6C12.2 41.3 17.4 35.4 25.2 35.4C31 35.4 35.1 38.3 36.5 43.9L48.7 43.9C47.4 32 38.2 24.5 24.7 24.5C10.1 24.5 0 35.3 0 50.6ZM68.8 75.4L80.8 75.4L101.4 26L88.8 26L79.8 48.7C77.7 54.1 75.9 59.3 75.2 62.4C74.6 59.7 72.9 54.6 70.8 48.7L62.2 26L49.2 26Z"/><path fill="#2B1A3F" d="M133.1 75.4L133.1 38.2L142.6 38.2L142.6 25.4L133.1 25.4L133.1 9.9L117.7 9.9L117.7 25.4L108.2 25.4L108.2 38.2L117.7 38.2L117.7 75.4ZM156.6 75.4L171.6 75.4L176.4 59.8C179.6 49.3 180.5 45.4 180.9 43.3C181.2 45.4 182.5 51.3 185 59.5L189.8 75.4L204.1 75.4L221.6 25.4L205.3 25.4L200.5 41.7C200 43.5 197.6 52.3 197 55.9C196.5 52.7 194.1 43.4 193.6 41.7L188.9 25.4L173.1 25.4L168 41.7C165.8 48.7 165.3 50.6 164.4 55.9C163.6 50.9 162.5 46 161.3 41.7L156.7 25.4L140.5 25.4ZM246.5 76.7C260.2 76.7 270.1 69.6 271.9 58.5L257.8 58.5C256.7 62.1 252.6 64.2 246.8 64.2C240 64.2 236.3 61.1 235.4 54.5L271.7 54.3L271.7 50.4C271.7 34.1 261.9 23.8 246.2 23.8C231.1 23.8 220.6 34.7 220.6 50.3C220.6 65.7 231.4 76.7 246.5 76.7ZM246.3 36.3C252.5 36.3 256.4 39.7 256.4 45L235.6 45C236.8 39.0 240.2 36.3 246.3 36.3ZM293 76.7C300.5 76.7 307.1 73.4 308.7 68.8L309.7 75.4L323.3 75.4L323.3 46.2C323.3 31.9 315.1 23.8 300.6 23.8C286.3 23.8 277 31.2 277 42.5L289.8 42.5C289.8 38.0 293.3 35.5 299.8 35.5C305.3 35.5 308.3 38.1 308.3 43.0L308.3 43.8L294.3 44.9C282.3 45.8 275.8 51.5 275.8 60.7C275.8 70.5 282.4 76.7 293 76.7ZM298.4 65.3C293.7 65.3 291.5 63.6 291.5 60.0C291.5 56.8 293.9 55.3 300.6 54.7L308.4 54L308.4 56.7C308.4 62.4 304.3 65.3 298.4 65.3ZM347.1 75.4L347.1 62.9L353.0 56.7L364.2 75.4L382.0 75.4L363.8 45.2L382.6 25.4L363.3 25.4L347.1 43.4L347.1 0L331.7 0L331.7 75.4Z"/></g></svg>').toString("base64")}`;

/** The link preview shown when a page is shared on WhatsApp, LinkedIn, X etc. */
export async function ogImage(title: string, subtitle: string) {
  const dir = join(process.cwd(), "lib/og-fonts");
  const [display, body] = await Promise.all([readFile(join(dir, "cabinet-grotesk-800.ttf")), readFile(join(dir, "general-sans-500.ttf"))]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "72px 80px", background: "linear-gradient(135deg, #ffffff 0%, #efeaf4 100%)", color: "#0b1220", fontFamily: "General Sans" }}>
        <div style={{ display: "flex" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={LOGO} width={320} height={52} alt="CV Tweak" />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ fontFamily: "Cabinet Grotesk", fontSize: title.length > 40 ? 66 : 80, letterSpacing: -2, lineHeight: 1.05, maxWidth: 1000 }}>{title}</div>
          <div style={{ fontSize: 32, color: "#3b4660", maxWidth: 980, lineHeight: 1.3 }}>{subtitle}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 28, color: "#2b1a3f" }}>cvtweak.in · Free for job seekers in India</div>
      </div>
    ),
    { ...OG_SIZE, fonts: [{ name: "Cabinet Grotesk", data: display, weight: 800 }, { name: "General Sans", data: body, weight: 500 }] },
  );
}
