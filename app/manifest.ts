import type { MetadataRoute } from "next";
import { SITE_NAME } from "@/lib/site";
import { ENTITY } from "@/lib/seo";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME}: Free Resume Builder & ATS Checker`,
    short_name: SITE_NAME,
    description: ENTITY,
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#2b1a3f",
    lang: "en-IN",
    icons: [
      { src: "/icon.svg", type: "image/svg+xml", sizes: "any" },
      { src: "/icon-192.png", type: "image/png", sizes: "192x192" },
      { src: "/logo.png", type: "image/png", sizes: "512x512" },
      { src: "/icon-maskable-512.png", type: "image/png", sizes: "512x512", purpose: "maskable" },
    ],
  };
}
