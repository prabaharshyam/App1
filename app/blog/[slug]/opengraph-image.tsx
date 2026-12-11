import { ogImage, OG_SIZE } from "@/lib/og";
import { getAllPosts, getPost } from "@/lib/blog";

export const alt = "CV Tweak blog";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const p = getPost((await params).slug);
  return ogImage(p?.title || "CV Tweak blog", "Career advice for job seekers in India, from the CV Tweak blog.");
}
