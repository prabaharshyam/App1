import { type Resume, splitLines, splitSkills } from "@/lib/resume";
import type { TemplateId } from "@/lib/templates";

export default function ResumePreview({ resume: r, template, watermark = false }: { resume: Resume; template: TemplateId; watermark?: boolean }) {
  const contact = [r.email, r.phone, r.location, ...r.links.split(/\s*[·|]\s*/)].map((s) => s.trim()).filter(Boolean);
  const exp = r.experience.filter((e) => e.role || e.company || e.bullets);
  const edu = r.education.filter((e) => e.degree || e.school);
  const proj = r.projects.filter((p) => p.name || p.bullets);
  const skills = splitSkills(r.skills);
  const certs = splitLines(r.certifications);
  const dates = (a: string, b: string) => [a, b].filter(Boolean).join(" – ");

  return (
    <article className={`resume tpl-${template}`} aria-label="Resume preview">
      <header className="r-head">
        <h1 className="r-name">{r.name || <span className="r-empty">Your Name</span>}</h1>
        {r.title && <p className="r-title">{r.title}</p>}
        {contact.length > 0 && (
          <p className="r-contact">
            {contact.map((c, i) => <span key={i}>{c}</span>)}
          </p>
        )}
      </header>

      {r.summary && (
        <section className="r-sec">
          <h2 className="r-sec-t">Summary</h2>
          <p>{r.summary}</p>
        </section>
      )}

      {exp.length > 0 && (
        <section className="r-sec">
          <h2 className="r-sec-t">Experience</h2>
          {exp.map((e) => (
            <div className="r-item" key={e.id}>
              <div className="r-row">
                <p><span className="r-role">{e.role}</span>{e.company && <span className="r-org">{e.role ? ", " : ""}{e.company}</span>}</p>
                <span className="r-date">{dates(e.start, e.end)}</span>
              </div>
              {e.location && <p className="r-sub">{e.location}</p>}
              {splitLines(e.bullets).length > 0 && (
                <ul className="r-bul">{splitLines(e.bullets).map((b, i) => <li key={i}>{b}</li>)}</ul>
              )}
            </div>
          ))}
        </section>
      )}

      {proj.length > 0 && (
        <section className="r-sec">
          <h2 className="r-sec-t">Projects</h2>
          {proj.map((p) => (
            <div className="r-item" key={p.id}>
              <div className="r-row">
                <p className="r-role">{p.name}</p>
                {p.link && <span className="r-date">{p.link}</span>}
              </div>
              {splitLines(p.bullets).length > 0 && (
                <ul className="r-bul">{splitLines(p.bullets).map((b, i) => <li key={i}>{b}</li>)}</ul>
              )}
            </div>
          ))}
        </section>
      )}

      {edu.length > 0 && (
        <section className="r-sec">
          <h2 className="r-sec-t">Education</h2>
          {edu.map((e) => (
            <div className="r-item" key={e.id}>
              <div className="r-row">
                <p><span className="r-role">{e.degree}</span>{e.school && <span className="r-org">{e.degree ? ", " : ""}{e.school}</span>}</p>
                <span className="r-date">{dates(e.start, e.end)}</span>
              </div>
              {e.score && <p className="r-sub">{e.score}</p>}
            </div>
          ))}
        </section>
      )}

      {skills.length > 0 && (
        <section className="r-sec">
          <h2 className="r-sec-t">Skills</h2>
          <p className="r-skills">{skills.map((s, i) => <span className="r-skill" key={i}>{s}</span>)}</p>
        </section>
      )}

      {certs.length > 0 && (
        <section className="r-sec">
          <h2 className="r-sec-t">Certifications</h2>
          <ul className="r-bul">{certs.map((c, i) => <li key={i}>{c}</li>)}</ul>
        </section>
      )}

      {watermark && <div className="r-watermark" aria-hidden="true"><span>PREVIEW</span></div>}
    </article>
  );
}
