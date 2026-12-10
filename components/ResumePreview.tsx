import type { CSSProperties, ReactNode } from "react";
import { type Resume, splitLines, splitSkills } from "@/lib/resume";
import { SIDE_LAYOUTS, getTemplate, type TemplateId } from "@/lib/templates";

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

export default function ResumePreview({ resume: r, template, watermark = false }: { resume: Resume; template: TemplateId; watermark?: boolean }) {
  const def = getTemplate(template);
  const contact = [r.email, r.phone, r.location, ...r.links.split(/\s*[·|]\s*/)].map((s) => s.trim()).filter(Boolean);
  const exp = r.experience.filter((e) => e.role || e.company || e.bullets);
  const edu = r.education.filter((e) => e.degree || e.school);
  const proj = r.projects.filter((p) => p.name || p.bullets);
  const skills = splitSkills(r.skills);
  const certs = splitLines(r.certifications);
  const dates = (a: string, b: string) => [a, b].filter(Boolean).join(" – ");

  // Freshers lead with education and projects: that's what a campus recruiter looks for first.
  const allIntern = exp.length > 0 && exp.every((e) => isIntern(e.role));
  const fresher = exp.length === 0 || allIntern;

  const sec = (key: string, title: string, body: ReactNode) => (
    <section className={`r-sec rs-${key}`} key={key}>
      <h2 className="r-sec-t">{title}</h2>
      <div className="r-sec-b">{body}</div>
    </section>
  );

  const S = {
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
          {p.link && <span className="r-date">{p.link}</span>}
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
    skills: skills.length > 0 ? sec("skills", "Skills", <p className="r-skills">{skills.map((s, i) => <span className="r-skill" key={i}>{s}</span>)}</p>) : null,
    certs: certs.length > 0 ? sec("certs", "Certifications", <ul className="r-bul">{certs.map((c, i) => <li key={i}>{c}</li>)}</ul>) : null,
  };

  const order = fresher
    ? [S.summary, S.education, S.projects, S.experience, S.skills, S.certs]
    : [S.summary, S.experience, S.projects, S.education, S.skills, S.certs];

  const style = { "--r-accent": def.accent, ...(def.band ? { "--r-band": def.band, "--r-band-hi": def.bandHi } : {}) } as CSSProperties;
  const ini = initials(r.name) || "YN";

  // Photo comes after the name in the HTML so ATS software reads the name first; CSS places it.
  const photo = def.photo
    ? r.photo
      ? <img className="r-photo" src={r.photo} alt="" />
      : <div className="r-photo r-photo-ini" data-initials={ini} aria-hidden="true" />
    : null;

  const name = <h1 className="r-name">{r.name || <span className="r-empty">Your Name</span>}</h1>;
  const title = r.title && <p className="r-title">{r.title}</p>;
  const mark = watermark && <div className="r-watermark" aria-hidden="true"><span>PREVIEW</span></div>;

  if (SIDE_LAYOUTS.includes(def.layout)) {
    // Two columns: the story (summary, experience, projects) in the main column; contact,
    // skills, certifications and (for experienced people) education in the side column.
    const side = fresher ? [S.skills, S.certs] : [S.education, S.skills, S.certs];
    const main = order.filter((x) => !side.includes(x));
    return (
      <article className={`resume L-${def.layout} f-${def.font} has-side`} style={style} aria-label="Resume preview">
        <div className="r-main">
          <header className="r-head">{name}{title}</header>
          {main}
        </div>
        <aside className="r-side">
          {photo}
          {contact.length > 0 && sec("contact", "Contact", <ul className="r-clist">{contact.map((c, i) => <li key={i}>{c}</li>)}</ul>)}
          {side}
        </aside>
        {mark}
      </article>
    );
  }

  return (
    <article className={`resume L-${def.layout} f-${def.font}${def.photo ? " has-photo" : ""}`} style={style} aria-label="Resume preview">
      <header className="r-head" data-initials={ini}>
        {name}
        {title}
        {contact.length > 0 && (
          <p className="r-contact">
            {contact.map((c, i) => <span key={i}>{c}</span>)}
          </p>
        )}
        {photo}
      </header>
      {order}
      {mark}
    </article>
  );
}
