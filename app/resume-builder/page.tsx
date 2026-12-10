import type { Metadata } from "next";
import Builder from "@/components/Builder";
import "../builder.css";

export const metadata: Metadata = {
  title: "Free Resume Builder Online: ATS-Friendly, No Sign-Up",
  description:
    "Free online resume builder and CV maker. Fill in your details, pick an ATS-friendly template, check your ATS score and download a PDF. No sign-up, no watermark.",
  alternates: { canonical: "/resume-builder" },
  keywords: ["resume builder", "free resume builder", "resume maker online free", "cv maker online", "resume builder online"],
};

export default async function Page({ searchParams }: { searchParams: Promise<{ template?: string }> }) {
  const { template } = await searchParams;
  return (
    <main>
      <Builder initialTemplate={template} />
    </main>
  );
}
