import type { CSSProperties, ReactNode } from "react";
import { type Resume, splitLines, splitSkills } from "@/lib/resume";
import { SIDE_LAYOUTS, getTemplate, type FontSet, type Layout, type TemplateId } from "@/lib/templates";

/**
 * Recruiters skim for numbers. Make quantified results (40,000+, 78%, ₹2 Cr, 5 hours)
 * stand out typographically. Years and codes like "PL-300" are left alone.
 */
const NUM = /(?<![\w\-/.])((?:₹|Rs\.?\s?|INR\s?|\$)?\d[\d,]*(?:\.\d+)?(?:\s?(?:%|\+|x|X|k|K|M|L|Cr|lakhs?|crores?)\b|%|\+)?\+?)/g;
function emph(text: string): ReactNode {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(NUM)) {
    const v = m[0];
    const i = m.index ?? 0;
    if (/^(19|20)\d\d$/.test(v.trim())) continue;
    if (i > last) out.push(text.slice(last, i));
    out.push(<strong className="r-num" key={i}>{v}</strong>);
    last = i + v.length;
  }
  if (last === 0) return text;
  out.push(text.slice(last));
  return out;
}

const initials = (name: string) =>
  name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");

const isIntern = (role: string) => /\b(intern|internship|trainee|apprentice)\b/i.test(role);

/** What the user can change on any template. */
export type ResumeStyle = { accent?: string; font?: FontSet; density?: "compact" | "normal" | "airy" };

/* Contact icons: vector shapes, so they add no text for ATS software to trip over. */
type IconKind = "mail" | "phone" | "pin" | "in" | "gh" | "web";
const kindOf = (c: string): IconKind =>
  c.includes("@") ? "mail"
    : /linkedin/i.test(c) ? "in"
    : /github/i.test(c) ? "gh"
    : /^\+?[\d\s()-]{7,}$/.test(c) ? "phone"
    : /\.(com|in|io|dev|me|org|net|co|app|ai)\b|https?:|www\./i.test(c) ? "web"
    : "pin";
const ICON: Record<IconKind, ReactNode> = {
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3.5 6.5l8.5 6.5 8.5-6.5" /></>,
  phone: <path d="M6.6 3.5h3l1.5 4.2-2 1.3a11 11 0 005.9 5.9l1.3-2 4.2 1.5v3a2 2 0 01-2.2 2A17 17 0 014.6 5.7a2 2 0 012-2.2z" />,
  pin: <><path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0113 0c0 4.9-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></>,
  in: <><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M8 10.5V16M8 7.6v.1M11.5 16v-5.5M11.5 13c0-1.6 1-2.6 2.3-2.6s2.2.9 2.2 2.6V16" /></>,
  gh: <path d="M9 19c-4 1.3-4-2-6-2.5m12 5v-3.4a3 3 0 00-.8-2.3c2.7-.3 5.6-1.3 5.6-6a4.6 4.6 0 00-1.3-3.2 4.3 4.3 0 00-.1-3.2s-1-.3-3.4 1.3a11.6 11.6 0 00-6 0C6.6 2.9 5.6 3.2 5.6 3.2a4.3 4.3 0 00-.1 3.2A4.6 4.6 0 004.2 9.6c0 4.6 2.9 5.7 5.6 6a3 3 0 00-.8 2.3V21" />,
  web: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" /></>,
};
const Ico = ({ k }: { k: IconKind }) => (
  <svg className="r-ico" viewBox="0 0 24 24" aria-hidden="true">{ICON[k]}</svg>
);

/** Side-column layouts: where the header and contact details go. */
const FULL_HEAD: Layout[] = ["duo", "strip"];

/** `headings` only for the real document (PDF export): name as h1, section titles as h2. Previews use divs so host pages keep a clean heading outline. */
export default function ResumePreview({ resume: r, template, watermark = false, style: custom, headings = false }: { resume: Resume; template: TemplateId; watermark?: boolean; style?: ResumeStyle; headings?: boolean }) {
  const NameTag = headings ? "h1" : "div";
  const SecTag = headings ? "h2" : "div";
  const def = getTemplate(template);
  const font = custom?.font ?? def.font;
  const accent = custom?.accent ?? def.accent;
  const contact = [r.email, r.phone, r.location, ...r.links.split(/\s*[·|]\s*/)].map((s) => s.trim()).filter(Boolean);
  const exp = r.experience.filter((e) => e.role || e.company || e.bullets);
  const edu = r.education.filter((e) => e.degree || e.school);
  const proj = r.projects.filter((p) => p.name || p.bullets);
  const skills = splitSkills(r.skills);
  const certs = splitLines(r.certifications);
  const ach = splitLines(r.achievements ?? "");
  const langs = splitSkills(r.languages ?? "");
  const vol = splitLines(r.volunteering ?? "");
  const ints = splitSkills(r.interests ?? "");
  const pers = splitLines(r.personal ?? "").map((l) => { const i = l.indexOf(":"); return i > 0 ? [l.slice(0, i).trim(), l.slice(i + 1).trim()] : ["", l]; });
  const dates = (a: string, b: string) => [a, b].filter(Boolean).join(" – ");

  // Freshers lead with education and projects: that's what a campus recruiter looks for first.
  const allIntern = exp.length > 0 && exp.every((e) => isIntern(e.role));
  const fresher = exp.length === 0 || allIntern;

  const sec = (key: string, title: string, body: ReactNode) => (
    <section className={`r-sec rs-${key}`} key={key}>
      <SecTag className="r-sec-t">{title}</SecTag>
      <div className="r-sec-b">{body}</div>
    </section>
  );
  const inline = (xs: string[], cls = "r-inline") => <p className={cls}>{xs.map((x, i) => <span className="r-in" key={i}>{x}</span>)}</p>;

  // Highlights (recruiter-first layout): the first three quantified results, lifted to the top.
  const quantified = [...exp.flatMap((e) => splitLines(e.bullets)), ...proj.flatMap((p) => splitLines(p.bullets))]
    .filter((b) => [...b.matchAll(NUM)].some((m) => !/^(19|20)\d\d$/.test(m[0].trim())))
    .slice(0, 3);

  const S = {
    highlights: def.layout === "highlights" && quantified.length > 0 ? sec("highlights", "Highlights", <ul className="r-hl">{quantified.map((b, i) => (
      <li key={i}><strong className="r-hl-n">{[...b.matchAll(NUM)].map((m) => m[0]).find((v) => !/^(19|20)\d\d$/.test(v.trim()))}</strong>{b}</li>
    ))}</ul>) : null,
    summary: r.summary ? sec("summary", "Summary", <p className="r-sum">{r.summary}</p>) : null,
    experience: exp.length > 0 ? sec("experience", allIntern ? "Internships" : "Experience", exp.map((e) => (
      <div className="r-item" key={e.id}>
        <div className="r-row">
          <p><span className="r-role">{e.role}</span>{e.company && <span className="r-org">{e.role ? ", " : ""}{e.company}</span>}</p>
          <span className="r-date">{dates(e.start, e.end)}</span>
        </div>
        {e.location && <p className="r-sub">{e.location}</p>}
        {splitLines(e.bullets).length > 0 && <ul className="r-bul">{splitLines(e.bullets).map((b, i) => <li key={i}>{emph(b)}</li>)}</ul>}
      </div>
    ))) : null,
    projects: proj.length > 0 ? sec("projects", "Projects", proj.map((p) => (
      <div className="r-item" key={p.id}>
        <div className="r-row">
          <p className="r-role">{p.name}</p>
          {p.link && <span className="r-date r-link">{p.link}</span>}
        </div>
        {splitLines(p.bullets).length > 0 && <ul className="r-bul">{splitLines(p.bullets).map((b, i) => <li key={i}>{emph(b)}</li>)}</ul>}
      </div>
    ))) : null,
    education: edu.length > 0 ? sec("education", "Education", edu.map((e) => (
      <div className="r-item" key={e.id}>
        <div className="r-row">
          <p><span className="r-role">{e.degree}</span>{e.school && <span className="r-org">{e.degree ? ", " : ""}{e.school}</span>}</p>
          <span className="r-date">{dates(e.start, e.end)}</span>
        </div>
        {e.score && <p className="r-sub">{e.score}</p>}
      </div>
    ))) : null,
    achievements: ach.length > 0 ? sec("achievements", "Achievements", <ul className="r-bul">{ach.map((a, i) => <li key={i}>{emph(a)}</li>)}</ul>) : null,
    skills: skills.length > 0 ? sec("skills", "Skills", <p className="r-skills">{skills.map((s, i) => <span className="r-skill" key={i}>{s}</span>)}</p>) : null,
    certs: certs.length > 0 ? sec("certs", "Certifications", <ul className="r-bul">{certs.map((c, i) => <li key={i}>{c}</li>)}</ul>) : null,
    languages: langs.length > 0 ? sec("languages", "Languages", inline(langs)) : null,
    volunteering: vol.length > 0 ? sec("volunteering", "Volunteering", <ul className="r-bul">{vol.map((v, i) => <li key={i}>{emph(v)}</li>)}</ul>) : null,
    interests: ints.length > 0 ? sec("interests", "Interests", inline(ints)) : null,
    personal: pers.length > 0 ? sec("personal", "Personal details", <dl className="r-kv">{pers.map(([k, v], i) => <div key={i}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>) : null,
    declaration: r.declaration ? sec("declaration", "Declaration", <><p className="r-decl">{r.declaration}</p>{r.name && <p className="r-sign">{r.name}</p>}</>) : null,
  };

  const order = [
    S.highlights, S.summary,
    ...(fresher ? [S.education, S.projects, S.experience] : [S.experience, S.projects, S.education]),
    S.achievements, S.skills, S.certs, S.languages, S.volunteering, S.interests, S.personal, S.declaration,
  ];

  const band = custom?.accent && def.band
    ? { "--r-band": `color-mix(in srgb, ${accent} 42%, #0b1020)`, "--r-band-hi": `color-mix(in srgb, ${accent} 32%, #fff)` }
    : def.band ? { "--r-band": def.band, "--r-band-hi": def.bandHi } : {};
  const style = { "--r-accent": accent, ...band } as unknown as CSSProperties;
  const ini = initials(r.name) || "YN";
  const dens = custom?.density && custom.density !== "normal" ? ` dn-${custom.density}` : "";
  const base = `resume L-${def.layout} f-${font}${dens}`;

  // Photo comes after the name in the HTML so ATS software reads the name first; CSS places it.
  // With no photo the slot is simply left out (no initials: they'd be read as text before the name).
  const photo = def.photo && r.photo ? <img className="r-photo" src={r.photo} alt="" /> : null;
  const noPhoto = def.photo && !r.photo ? " no-photo" : "";

  const name = <NameTag className="r-name">{r.name || <span className="r-empty">Your Name</span>}</NameTag>;
  const title = r.title && <p className="r-title">{r.title}</p>;
  const contactLine = contact.length > 0 && (
    <p className="r-contact">{contact.map((c, i) => <span key={i}><Ico k={kindOf(c)} />{c}</span>)}</p>
  );
  const mark = watermark && <div className="r-watermark" aria-hidden="true"><span>PREVIEW</span></div>;

  if (SIDE_LAYOUTS.includes(def.layout)) {
    // Two columns: the story (summary, experience, projects) in the main column; contact,
    // skills, languages and (for experienced people) education in the side column.
    const full = FULL_HEAD.includes(def.layout);
    const side = def.layout === "strip"
      ? [S.skills, fresher ? null : S.education, S.languages]
      : [fresher ? null : S.education, S.skills, S.languages, S.certs, S.interests, S.personal];
    const main = order.filter((x) => !side.includes(x));
    return (
      <article className={`${base} has-side${noPhoto}`} style={style} aria-label="Resume preview">
        {full && <header className="r-head" data-initials={ini}>{name}{title}{contactLine}</header>}
        <div className="r-main">
          {!full && <header className="r-head">{name}{title}</header>}
          {main}
        </div>
        <aside className="r-side">
          {photo}
          {!full && contact.length > 0 && sec("contact", "Contact", <ul className="r-clist">{contact.map((c, i) => <li key={i}><Ico k={kindOf(c)} />{c}</li>)}</ul>)}
          {side}
        </aside>
        {mark}
      </article>
    );
  }

  return (
    <article className={`${base}${def.photo ? " has-photo" : ""}${noPhoto}`} style={style} aria-label="Resume preview">
      <header className="r-head" data-initials={ini}>
        {name}
        {title}
        {contactLine}
        {photo}
      </header>
      {order}
      {mark}
    </article>
  );
}
