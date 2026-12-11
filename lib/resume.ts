export type Experience = { id: string; role: string; company: string; location: string; start: string; end: string; bullets: string };
export type Education = { id: string; degree: string; school: string; start: string; end: string; score: string };
export type Project = { id: string; name: string; link: string; bullets: string };

export type Resume = {
  name: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  links: string;
  summary: string;
  experience: Experience[];
  education: Education[];
  projects: Project[];
  skills: string;
  certifications: string;
  /** Square JPEG data URL, resized in the browser. Only photo templates show it. */
  photo?: string;
  // Optional sections (older saved resumes won't have them)
  achievements?: string;
  languages?: string;
  volunteering?: string;
  interests?: string;
  /** One "Label: value" per line, e.g. "Date of birth: 12 March 2002". Common in India and the Gulf. */
  personal?: string;
  declaration?: string;
};

export const DECLARATION = "I hereby declare that the information given above is true to the best of my knowledge and belief.";

export const uid = () => Math.random().toString(36).slice(2, 10);

export const blankExperience = (): Experience => ({ id: uid(), role: "", company: "", location: "", start: "", end: "", bullets: "" });
export const blankEducation = (): Education => ({ id: uid(), degree: "", school: "", start: "", end: "", score: "" });
export const blankProject = (): Project => ({ id: uid(), name: "", link: "", bullets: "" });

export const emptyResume = (): Resume => ({
  name: "", title: "", email: "", phone: "", location: "", links: "", summary: "",
  experience: [blankExperience()], education: [blankEducation()], projects: [], skills: "", certifications: "",
});

export const sampleResume = (): Resume => ({
  name: "Priya Sharma",
  title: "Data Analyst",
  email: "priya.sharma@email.com",
  phone: "+91 98765 43210",
  location: "Bengaluru, Karnataka",
  links: "linkedin.com/in/priyasharma · github.com/priyasharma",
  summary:
    "Data analyst with 2 years of experience turning messy business data into clear dashboards and decisions. Strong in SQL, Python and Power BI, with a habit of automating the reports nobody wants to build by hand.",
  experience: [
    {
      id: uid(), role: "Data Analyst", company: "Finserve Technologies", location: "Bengaluru", start: "Jul 2023", end: "Present",
      bullets:
        "Built Power BI dashboards for the collections team, replacing 6 manual Excel reports\nWrote SQL queries to track loan repayment trends across 40,000+ accounts\nAutomated weekly KPI emails with Python, saving the team about 5 hours a week",
    },
    {
      id: uid(), role: "Analytics Intern", company: "RetailKart", location: "Remote", start: "Jan 2023", end: "Jun 2023",
      bullets: "Cleaned and merged sales data from 3 regional systems\nPresented a basket-analysis study that informed festive-season bundles",
    },
  ],
  education: [{ id: uid(), degree: "B.Tech, Computer Science", school: "PES University, Bengaluru", start: "2019", end: "2023", score: "CGPA 8.4" }],
  projects: [
    { id: uid(), name: "IPL Win Predictor", link: "github.com/priyasharma/ipl", bullets: "Logistic-regression model predicting match outcomes from live score data, 78% accuracy on 2023 season" },
  ],
  skills: "SQL, Python, Power BI, Excel, Pandas, A/B testing, Statistics, Stakeholder communication",
  certifications: "Google Data Analytics Professional Certificate\nMicrosoft PL-300: Power BI Data Analyst",
  achievements: "Finserve Spot Award, Q2 2024, for the collections dashboard\nTop 5% in a national data-science hackathon, among 12,000+ teams",
  languages: "English (fluent), Hindi (fluent), Kannada (conversational)",
});

export const splitLines = (s: string) =>
  s.split("\n").map((l) => l.replace(/^\s*[-•*·▪]\s*/, "").trim()).filter(Boolean);

export const splitSkills = (s: string) => s.split(/[,\n]/).map((x) => x.trim()).filter(Boolean);

/** Plain-text version of the resume, for AI scoring. */
export function resumeToText(r: Resume): string {
  const out: string[] = [];
  out.push([r.name, r.title].filter(Boolean).join(" — "));
  out.push([r.email, r.phone, r.location, r.links].filter(Boolean).join(" | "));
  if (r.summary) out.push("\nSUMMARY\n" + r.summary);
  const exp = r.experience.filter((e) => e.role || e.company);
  if (exp.length) {
    out.push("\nEXPERIENCE");
    for (const e of exp) {
      out.push(`${e.role}, ${e.company}${e.location ? ", " + e.location : ""} (${[e.start, e.end].filter(Boolean).join(" – ")})`);
      splitLines(e.bullets).forEach((b) => out.push("- " + b));
    }
  }
  const pr = r.projects.filter((p) => p.name);
  if (pr.length) {
    out.push("\nPROJECTS");
    for (const p of pr) {
      out.push(p.name + (p.link ? ` (${p.link})` : ""));
      splitLines(p.bullets).forEach((b) => out.push("- " + b));
    }
  }
  const ed = r.education.filter((e) => e.degree || e.school);
  if (ed.length) {
    out.push("\nEDUCATION");
    for (const e of ed) out.push(`${e.degree}, ${e.school} (${[e.start, e.end].filter(Boolean).join(" – ")})${e.score ? " — " + e.score : ""}`);
  }
  if (r.skills) out.push("\nSKILLS\n" + splitSkills(r.skills).join(", "));
  if (r.certifications) out.push("\nCERTIFICATIONS\n" + splitLines(r.certifications).join("\n"));
  if (r.achievements) out.push("\nACHIEVEMENTS\n" + splitLines(r.achievements).map((x) => "- " + x).join("\n"));
  if (r.languages) out.push("\nLANGUAGES\n" + splitSkills(r.languages).join(", "));
  if (r.volunteering) out.push("\nVOLUNTEERING\n" + splitLines(r.volunteering).map((x) => "- " + x).join("\n"));
  if (r.interests) out.push("\nINTERESTS\n" + splitSkills(r.interests).join(", "));
  if (r.personal) out.push("\nPERSONAL DETAILS\n" + splitLines(r.personal).join("\n"));
  return out.join("\n");
}

/** Turn AI-imported fields into the builder's resume format. Keeps the user's photo. */
export function fromImported(x: import("@/app/api/import/route").ImportedResume, photo?: string): Resume {
  const lines = (a: string[] | undefined) => (a || []).map((s) => s.trim()).filter(Boolean).join("\n");
  const r: Resume = {
    name: x.name || "", title: x.title || "", email: x.email || "", phone: x.phone || "", location: x.location || "",
    links: (x.links || []).map((s) => s.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "")).filter(Boolean).join(" · "),
    summary: x.summary || "",
    experience: (x.experience || []).map((e) => ({ id: uid(), role: e.role, company: e.company, location: e.location, start: e.start, end: e.end, bullets: lines(e.bullets) })),
    education: (x.education || []).map((e) => ({ id: uid(), degree: e.degree, school: e.school, start: e.start, end: e.end, score: e.score })),
    projects: (x.projects || []).map((p) => ({ id: uid(), name: p.name, link: p.link, bullets: lines(p.bullets) })),
    skills: (x.skills || []).map((s) => s.trim()).filter(Boolean).join(", "),
    certifications: lines(x.certifications),
  };
  if (!r.experience.length) r.experience = [blankExperience()];
  if (!r.education.length) r.education = [blankEducation()];
  const comma = (a: string[] | undefined) => (a || []).map((s) => s.trim()).filter(Boolean).join(", ");
  if (x.achievements?.length) r.achievements = lines(x.achievements);
  if (x.volunteering?.length) r.volunteering = lines(x.volunteering);
  if (x.personal?.length) r.personal = lines(x.personal);
  if (x.languages?.length) r.languages = comma(x.languages);
  if (x.interests?.length) r.interests = comma(x.interests);
  if (x.hasDeclaration) r.declaration = DECLARATION;
  if (photo) r.photo = photo;
  return r;
}
