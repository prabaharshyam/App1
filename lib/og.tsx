import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

const LOGO = `data:image/svg+xml;base64,${Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="5" fill="#12352b"/><g fill="#f3f2ea"><path transform="translate(3.749 19.2) scale(0.0215 -0.0215)" d="M40 262Q40 389 113.0 465.0Q186 541 314 541Q346 541 482 506Q482 444 475 355H404L393 462Q331 480 312 480Q246 480 208.5 422.5Q171 365 171 269Q171 177 213.5 117.0Q256 57 330 57Q370 57 400.0 67.5Q430 78 472 102Q494 82 492 54Q399 -10 302 -10Q184 -10 112.0 64.0Q40 138 40 262Z"/><path transform="translate(15.015 19.2) scale(0.0215 -0.0215)" d="M7 508Q7 522 11 531H260Q264 522 264.0 508.0Q264 494 261 487L200 476L329 135L461 478L397 489Q392 499 392 509Q392 518 397 531H587Q591 522 591 509Q591 497 587 489L534 478L335 0H262L63 477L12 487Q7 497 7 508Z"/></g><rect x="7" y="23" width="18" height="2.4" rx=".4" fill="#f2c94c"/><g fill="#12352b"><rect x="11.5" y="23" width=".9" height="1.3"/><rect x="15.55" y="23" width=".9" height="1.6"/><rect x="19.6" y="23" width=".9" height="1.3"/></g></svg>').toString("base64")}`;

/** The link preview shown when a page is shared on WhatsApp, LinkedIn, X etc.: bottle-green cloth, Recia headline, a measuring tape along the foot. */
export async function ogImage(title: string, subtitle: string) {
  const dir = join(process.cwd(), "lib/og-fonts");
  const [display, body] = await Promise.all([readFile(join(dir, "recia-600.ttf")), readFile(join(dir, "switzer-500.ttf"))]);
  const ticks = Array.from({ length: 61 }, (_, i) => i);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 80px 0", background: "#12352b", color: "#f3f2ea", fontFamily: "Switzer" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ display: "flex", borderRadius: 11, boxShadow: "0 0 0 2px rgba(243,242,234,.28)" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={LOGO} width={60} height={60} alt="" />
          </div>
          <div style={{ fontFamily: "Recia", fontSize: 40 }}>CV Tweak</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ fontFamily: "Recia", fontSize: title.length > 40 ? 64 : 78, letterSpacing: -1, lineHeight: 1.05, maxWidth: 1020 }}>{title}</div>
          <div style={{ fontSize: 30, color: "#b3c3ba", maxWidth: 980, lineHeight: 1.3 }}>{subtitle}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 24, color: "#f2c94c" }}>cvtweak.in · Free for job seekers in India</div>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", height: 46, margin: "0 -80px", padding: "0 40px", background: "#f2c94c" }}>
            {ticks.map((i) => <div key={i} style={{ width: 2, height: i % 10 === 0 ? 24 : i % 5 === 0 ? 16 : 9, background: "#14221d" }} />)}
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: [{ name: "Recia", data: display, weight: 600 }, { name: "Switzer", data: body, weight: 500 }] },
  );
}
