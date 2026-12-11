import { getAllPosts, getPostMarkdown } from "./blog";
import { EXAMPLES } from "./examples";
import { FREE_COUNT, TEMPLATES } from "./templates";
import { FREE_ATS_PER_DAY, FREE_COACH_SESSIONS, FREE_REWRITES, PAY_LINKS, PRICING } from "./site";
import { ENTITY, PAGES, abs } from "./seo";

/* /llms.txt and /llms-full.txt (https://llmstxt.org): a plain-text map of the site
   for AI answer engines. Built from the same data as the pages, so it never drifts. */

const link = (name: string, path: string, note: string) => `- [${name}](${abs(path)}): ${note}`;

function header() {
  return [
    "# CV Tweak",
    "",
    `> ${ENTITY}`,
    "",
    "Key facts:",
    `- Website: ${abs("/")}. Audience: freshers and early-career professionals (about 1-5 years) applying for jobs in India.`,
    `- Free: the resume builder, ${FREE_COUNT} of ${TEMPLATES.length} templates, unlimited PDF and Word downloads, ${FREE_ATS_PER_DAY} ATS score checks a day, ${FREE_REWRITES} AI rewrite and ${FREE_COACH_SESSIONS} Spotlight Coach session to try. No sign-up.`,
    `- Paid (one-time UPI packs, no subscription): ₹${PRICING.starter.price} for ${PRICING.starter.rewrites} AI rewrites, ₹${PRICING.pro.price} for ${PRICING.pro.rewrites}, premium templates included.${PAY_LINKS.starter ? "" : " Payments are opening soon."}`,
    "- The AI never invents facts: it rewrites only what the user wrote and marks missing numbers as placeholders such as [X%] for the user to fill in.",
    "- Privacy: resumes are saved in the user's browser; text sent for AI features is processed, not stored, and never sold.",
    "- Output: text-based A4 PDFs that applicant tracking systems (ATS) can read, plus Word (.docx).",
    "- Company: CV Tweak is a brand of Zereh Ventures.",
    "",
  ];
}

function sections() {
  const P = PAGES;
  const tools = [P.builder, P.ats, P.templates, P.examples, P.interview, P.linkedin, P.jobs, P.tracker, P.pricing];
  const posts = getAllPosts();
  return {
    tools: ["## Tools", "", link("Home", P.home.path, P.home.summary), ...tools.map((p) => link(p.name, p.path, p.summary)), ""],
    examples: ["## Resume examples by role", "", ...EXAMPLES.map((e) => link(`${e.role} resume example`, `/resume-examples/${e.slug}`, `${e.level}. ${e.intro}`)), ""],
    guides: ["## Guides", "", link("All guides", P.blog.path, P.blog.summary), ...posts.map((p) => link(p.title, `/blog/${p.slug}`, p.description)), ""],
    company: ["## Company", "", ...[P.contact, P.privacy, P.terms, P.refund].map((p) => link(p.name, p.path, p.summary)), ""],
  };
}

export function llmsTxt() {
  const s = sections();
  return [...header(), ...s.tools, ...s.examples, ...s.guides, "## Optional", "", ...s.company.slice(2)].join("\n");
}

export function llmsFullTxt() {
  const s = sections();
  const posts = getAllPosts().map((p) => [`## ${p.title}`, "", `URL: ${abs(`/blog/${p.slug}`)}`, `Published: ${p.date}${p.updated ? `. Updated: ${p.updated}` : ""}`, "", getPostMarkdown(p.slug), "", ...(p.faqs.length ? ["### FAQs", "", ...p.faqs.flatMap((f) => [`**${f.q}**`, "", f.a, ""])] : []), ""].join("\n"));
  const examples = EXAMPLES.map((e) =>
    [`## ${e.role} resume example`, "", `URL: ${abs(`/resume-examples/${e.slug}`)}`, `Best for: ${e.level}`, "", e.intro, "", `Summary tip: ${e.summaryTip}`, "", "Bullet points, weak vs strong:", ...e.bullets.map((b) => `- Weak: ${b.weak}\n  Strong: ${b.strong}`), "", `Skills recruiters search for: ${e.skills.join(", ")}`, "", "Tips:", ...e.tips.map((t) => `- ${t}`), "", ...e.faqs.flatMap((f) => [`**${f.q}**`, "", f.a, ""])].join("\n"),
  );
  return [...header(), ...s.tools, ...s.company, "# Guides (full text)", "", ...posts, "# Resume examples (full text)", "", "All people, companies and numbers in the examples are fictional.", "", ...examples].join("\n");
}
