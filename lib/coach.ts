import { type Resume, splitLines, splitSkills, uid } from "./resume";

/** Resume items the coach can point at: "E1" -> experience id, "P1" -> project id. Fixed when a session starts. */
export type ItemRefs = Record<string, string>;

const hasExp = (e: Resume["experience"][number]) => !!(e.role || e.company || e.bullets);
const hasProj = (p: Resume["projects"][number]) => !!(p.name || p.bullets);

export function itemRefs(r: Resume): ItemRefs {
  const refs: ItemRefs = {};
  r.experience.filter(hasExp).forEach((e, i) => { if (i < 9) refs["E" + (i + 1)] = e.id; });
  r.projects.filter(hasProj).forEach((p, i) => { if (i < 9) refs["P" + (i + 1)] = p.id; });
  return refs;
}

/** The resume as text with item codes, so the coach can say which item a question improves. */
export function resumeForCoach(r: Resume, refs: ItemRefs): string {
  const out: string[] = [];
  out.push(`Target title: ${r.title || "(not given)"}`);
  if (r.summary) out.push(`\nSUMMARY\n${r.summary}`);
  for (const [code, id] of Object.entries(refs)) {
    if (code.startsWith("E")) {
      const e = r.experience.find((x) => x.id === id);
      if (e) out.push(`\n[${code}] ${e.role}, ${e.company} (${[e.start, e.end].filter(Boolean).join(" – ")})\n${splitLines(e.bullets).map((b) => "- " + b).join("\n") || "- (no points yet)"}`);
    } else {
      const p = r.projects.find((x) => x.id === id);
      if (p) out.push(`\n[${code}] Project: ${p.name}\n${splitLines(p.bullets).map((b) => "- " + b).join("\n") || "- (no points yet)"}`);
    }
  }
  const ed = r.education.filter((e) => e.degree || e.school);
  if (ed.length) out.push(`\nEDUCATION\n${ed.map((e) => `${e.degree}, ${e.school}${e.score ? " — " + e.score : ""}`).join("\n")}`);
  if (r.skills) out.push(`\nSKILLS\n${splitSkills(r.skills).join(", ")}`);
  out.push(`\n[A] ACHIEVEMENTS\n${splitLines(r.achievements || "").map((b) => "- " + b).join("\n") || "- (none yet)"}`);
  if (r.certifications) out.push(`\nCERTIFICATIONS\n${splitLines(r.certifications).join("\n")}`);
  return out.join("\n");
}

/** One item's text, sent with each answer so the coach writes a line that fits. */
export function itemText(r: Resume, refs: ItemRefs, target: string): string {
  const id = refs[target];
  if (target.startsWith("E") && id) {
    const e = r.experience.find((x) => x.id === id);
    if (e) return `${e.role}, ${e.company}\n${splitLines(e.bullets).map((b) => "- " + b).join("\n")}`;
  }
  if (target.startsWith("P") && id) {
    const p = r.projects.find((x) => x.id === id);
    if (p) return `Project: ${p.name}\n${splitLines(p.bullets).map((b) => "- " + b).join("\n")}`;
  }
  if (target === "A") return `Achievements\n${splitLines(r.achievements || "").map((b) => "- " + b).join("\n")}`;
  return "";
}

/** Human label for where a line will go, e.g. "Data Analyst, Finserve". */
export function targetLabel(r: Resume, refs: ItemRefs, target: string): string {
  const id = refs[target];
  if (target.startsWith("E") && id) {
    const e = r.experience.find((x) => x.id === id);
    if (e) return [e.role, e.company].filter(Boolean).join(", ") || "Experience";
  }
  if (target === "P+") return "a new project";
  if (target.startsWith("P") && id) {
    const p = r.projects.find((x) => x.id === id);
    if (p) return p.name || "Project";
  }
  return "Achievements";
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** Put the new line first in its item (the line recruiters read first), or replace the line it improves. */
function placeLine(text: string, line: string, existing: string): string {
  const lines = splitLines(text);
  const i = existing ? lines.findIndex((l) => norm(l) === norm(existing)) : -1;
  if (i >= 0) lines.splice(i, 1);
  return [line, ...lines].join("\n");
}

export function applyLine(
  r: Resume, refs: ItemRefs,
  a: { target: string; bullet: string; existing?: string; projectName?: string; skills?: string[] },
): Resume {
  const line = a.bullet.trim();
  let next: Resume = r;
  const id = refs[a.target];
  if (a.target.startsWith("E") && id && r.experience.some((e) => e.id === id)) {
    next = { ...r, experience: r.experience.map((e) => (e.id === id ? { ...e, bullets: placeLine(e.bullets, line, a.existing || "") } : e)) };
  } else if (a.target === "P+") {
    next = { ...r, projects: [...r.projects, { id: uid(), name: a.projectName || "Project", link: "", bullets: line }] };
  } else if (a.target.startsWith("P") && id && r.projects.some((p) => p.id === id)) {
    next = { ...r, projects: r.projects.map((p) => (p.id === id ? { ...p, bullets: placeLine(p.bullets, line, a.existing || "") } : p)) };
  } else {
    next = { ...r, achievements: placeLine(r.achievements || "", line, a.existing || "") };
  }
  const have = new Set(splitSkills(next.skills).map(norm));
  const add = (a.skills || []).map((s) => s.trim()).filter((s) => s && !have.has(norm(s)));
  if (add.length) next = { ...next, skills: [...splitSkills(next.skills), ...add].join(", ") };
  return next;
}

/* ---------- Career Vault: approved stories, kept in this browser ---------- */

export type Story = { id: string; question: string; answer: string; bullet: string; at: string };
const VAULT = "cvt_vault_v1";

export function loadVault(): Story[] {
  try { const v = localStorage.getItem(VAULT); return v ? (JSON.parse(v) as Story[]) : []; } catch { return []; }
}
export function saveStory(s: Omit<Story, "id" | "at">): void {
  try {
    const all = loadVault().filter((x) => norm(x.bullet) !== norm(s.bullet));
    all.unshift({ ...s, id: uid().slice(0, 6), at: new Date().toISOString().slice(0, 10) });
    localStorage.setItem(VAULT, JSON.stringify(all.slice(0, 60)));
  } catch { /* storage full or blocked */ }
}
export function clearVault(): void { try { localStorage.removeItem(VAULT); } catch { /* ignore */ } }

/** Compact form of each story for the coach: the approved line plus what the user said. */
export const vaultForCoach = (v: Story[]) =>
  v.slice(0, 40).map((s) => ({ id: s.id, story: `${s.bullet} (They said: ${s.answer.slice(0, 300)})` }));
