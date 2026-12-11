import { uid, type Resume } from "./resume";

export type RoleExample = {
  slug: string;
  role: string;
  /** Who the example is for, e.g. "2 years' experience" or "Fresher". */
  level: string;
  template: string;
  intro: string;
  resume: Resume;
  summaryTip: string;
  bullets: { weak: string; strong: string }[];
  skills: string[];
  tips: string[];
  faqs: { q: string; a: string }[];
};

export const job = (role: string, company: string, location: string, start: string, end: string, bullets: string[]) =>
  ({ id: uid(), role, company, location, start, end, bullets: bullets.join("\n") });
export const edu = (degree: string, school: string, start: string, end: string, score: string) => ({ id: uid(), degree, school, start, end, score });
export const proj = (name: string, link: string, bullets: string[]) => ({ id: uid(), name, link, bullets: bullets.join("\n") });
export const lines = (...l: string[]) => l.join("\n");

