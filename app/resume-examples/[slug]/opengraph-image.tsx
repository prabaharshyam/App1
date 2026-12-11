import { ogImage, OG_SIZE } from "@/lib/og";
import { EXAMPLES, getExample } from "@/lib/examples";

export const alt = "Resume example on CV Tweak";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return EXAMPLES.map((e) => ({ slug: e.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const e = getExample((await params).slug);
  return ogImage(e ? `${e.role} resume example` : "Resume examples", "A ready-to-edit format, the skills recruiters search for and stronger bullet points. Edit it free.");
}
