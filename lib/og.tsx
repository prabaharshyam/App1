import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

const LOGO = `data:image/svg+xml;base64,${Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect class="lg-bg" width="32" height="32" rx="7" fill="#0b3d2e"/><g class="lg-fg" fill="#f4f1e8"><path transform="translate(3.749 19.2) scale(0.0215 -0.0215)" d="M40 262Q40 389 113.0 465.0Q186 541 314 541Q346 541 482 506Q482 444 475 355H404L393 462Q331 480 312 480Q246 480 208.5 422.5Q171 365 171 269Q171 177 213.5 117.0Q256 57 330 57Q370 57 400.0 67.5Q430 78 472 102Q494 82 492 54Q399 -10 302 -10Q184 -10 112.0 64.0Q40 138 40 262Z"/><path transform="translate(15.015 19.2) scale(0.0215 -0.0215)" d="M7 508Q7 522 11 531H260Q264 522 264.0 508.0Q264 494 261 487L200 476L329 135L461 478L397 489Q392 499 392 509Q392 518 397 531H587Q591 522 591 509Q591 497 587 489L534 478L335 0H262L63 477L12 487Q7 497 7 508Z"/></g><rect class="lg-ac" x="9" y="23.2" width="14" height="1.6" rx=".8" fill="#d4ac52"/></svg>').toString("base64")}`;

/** The link preview shown when a page is shared on WhatsApp, LinkedIn, X etc. */
export async function ogImage(title: string, subtitle: string) {
  const dir = join(process.cwd(), "lib/og-fonts");
  const [display, body] = await Promise.all([readFile(join(dir, "cabinet-grotesk-800.ttf")), readFile(join(dir, "general-sans-500.ttf"))]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "72px 80px", background: "linear-gradient(135deg, #ffffff 0%, #ebf3ef 100%)", color: "#0b1220", fontFamily: "General Sans" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={LOGO} width={64} height={64} alt="" />
          <div style={{ fontFamily: "Cabinet Grotesk", fontSize: 42, letterSpacing: -1 }}>CV Tweak</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ fontFamily: "Cabinet Grotesk", fontSize: title.length > 40 ? 66 : 80, letterSpacing: -2, lineHeight: 1.05, maxWidth: 1000 }}>{title}</div>
          <div style={{ fontSize: 32, color: "#3b4660", maxWidth: 980, lineHeight: 1.3 }}>{subtitle}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 28, color: "#0f513d" }}>cvtweak.in · Free for job seekers in India</div>
      </div>
    ),
    { ...OG_SIZE, fonts: [{ name: "Cabinet Grotesk", data: display, weight: 800 }, { name: "General Sans", data: body, weight: 500 }] },
  );
}
