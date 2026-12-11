import { ogImage, OG_SIZE } from "@/lib/og";

export const alt = "CV Tweak: free resume builder and ATS score checker for India";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return ogImage("Get your resume seen by recruiters.", "Free resume builder, ATS score checker, AI coach and job matches for India.");
}
