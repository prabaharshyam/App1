"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Arrow, Plus, Trash } from "./Icons";
import { emptyResume } from "@/lib/resume";
import { track } from "@/lib/track";
import {
  type JobStatus, type Version, MAX_VERSIONS, STATUSES, createVersion, ensureFromLegacy, ensureStore, loadStore, removeVersion, updateVersion, versionName,
} from "@/lib/versions";

const fmtDate = (iso: string) => {
  if (!iso) return "";
  const d = new Date(iso + "T00:00:00");
  return isNaN(+d) ? iso : d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
};
const ago = (t: number) => {
  const d = Math.floor((Date.now() - t) / 86400000);
  return d <= 0 ? "today" : d === 1 ? "yesterday" : `${d} days ago`;
};
const href = (url: string) => (/^https?:\/\//i.test(url) ? url : `https://${url}`);

export default function JobTracker() {
  const [list, setList] = useState<Version[] | null>(null);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ role: "", company: "", link: "", jd: "", from: "" });
  const [err, setErr] = useState("");
  const [openNote, setOpenNote] = useState("");

  const refresh = () => setList(loadStore()?.list || []);
  useEffect(() => {
    ensureFromLegacy();
    refresh();
    const on = (e: StorageEvent) => { if (e.key === "cvt_versions_v1") refresh(); };
    window.addEventListener("storage", on);
    return () => window.removeEventListener("storage", on);
  }, []);

  if (!list) return <div className="jt-empty" aria-busy="true" />;

  const bases = list.filter((v) => !v.job);
  const jobs = list.filter((v) => v.job);
  const hasResume = list.length > 0;

  const startAdd = () => {
    setForm({ role: "", company: "", link: "", jd: "", from: (bases[0] || list[0])?.id || "" });
    setErr(""); setAdding(true);
    track("tracker_add_open");
  };

  const add = () => {
    if (!form.role.trim() || !form.company.trim()) { setErr("Add the job title and company."); return; }
    let src = list.find((v) => v.id === form.from);
    if (!src) {
      // No resume yet: start blank; they can import or fill it in the builder.
      const s = ensureStore({ resume: emptyResume(), template: "modern", style: {}, jd: "" });
      src = s.list[0];
    }
    const v = createVersion(
      { resume: src.resume, template: src.template, style: src.style, jd: form.jd.trim() },
      { role: form.role.trim(), company: form.company.trim(), link: form.link.trim() },
      false,
    );
    if (!v) { setErr(`You can keep up to ${MAX_VERSIONS} versions. Delete old ones first.`); return; }
    setAdding(false);
    refresh();
    track("tracker_add", { has_jd: !!v.jd });
  };

  const setStatus = (v: Version, status: JobStatus) => {
    updateVersion(v.id, { job: { status } });
    refresh();
    track("tracker_status", { status });
  };

  const del = (v: Version) => {
    if (!confirm(`Delete “${versionName(v)}” and its resume version? This can't be undone.`)) return;
    removeVersion(v.id);
    refresh();
  };

  const counts = Object.fromEntries(STATUSES.map((s) => [s.id, jobs.filter((v) => v.job!.status === s.id).length]));

  return (
    <div className="jt">
      <div className="jt-top">
        <div className="jt-stats">
          {STATUSES.map((s) => (
            <div key={s.id} className={`jt-stat st-${s.id}`}><strong>{counts[s.id]}</strong><span>{s.label}</span></div>
          ))}
        </div>
        <button className="btn btn-accent" onClick={startAdd}><Plus /> Add a job</button>
      </div>

      {adding && (
        <div className="jt-add">
          <h3>Add a job you&apos;re applying to</h3>
          <p className="hint">We make a copy of your resume just for this job, so you can tailor it without changing your main one.</p>
          <div className="jt-grid">
            <div className="field"><label htmlFor="jt-role">Job title</label><input id="jt-role" className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} placeholder="Data Analyst" /></div>
            <div className="field"><label htmlFor="jt-co">Company</label><input id="jt-co" className="input" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Swiggy" /></div>
            <div className="field"><label htmlFor="jt-link">Job link (optional)</label><input id="jt-link" className="input" value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} placeholder="naukri.com/job-listings-…" /></div>
            {list.length > 1 && (
              <div className="field"><label htmlFor="jt-from">Start from</label>
                <select id="jt-from" className="select" value={form.from} onChange={(e) => setForm({ ...form, from: e.target.value })}>
                  {list.map((v) => <option key={v.id} value={v.id}>{versionName(v)}{v.job ? "" : " (main)"}</option>)}
                </select>
              </div>
            )}
          </div>
          <div className="field" style={{ marginTop: 12 }}><label htmlFor="jt-jd">Job description (optional, recommended)</label>
            <textarea id="jt-jd" className="textarea" rows={4} value={form.jd} onChange={(e) => setForm({ ...form, jd: e.target.value })} placeholder="Paste it here. Your ATS match score, AI rewrite and Spotlight Coach will tailor to it." />
          </div>
          {err && <p className="notice err" style={{ marginTop: 12 }}>{err}</p>}
          <div className="jt-add-foot">
            <button className="btn btn-accent" onClick={add}>Add job</button>
            <button className="btn btn-ghost" onClick={() => setAdding(false)}>Cancel</button>
          </div>
        </div>
      )}

      {jobs.length === 0 && !adding ? (
        <div className="jt-empty">
          <h3>No jobs yet</h3>
          <p>Add each job you apply to. You get a resume version tailored to it, its match score, and a clear view of where every application stands.</p>
          <div className="jt-add-foot">
            <button className="btn btn-accent" onClick={startAdd}><Plus /> Add your first job</button>
            {!hasResume && <Link className="btn btn-ghost" href="/resume-builder">Build my resume first <Arrow /></Link>}
          </div>
        </div>
      ) : (
        <div className="jt-board">
          {STATUSES.map((s) => {
            const col = jobs.filter((v) => v.job!.status === s.id).sort((a, b) => b.updatedAt - a.updatedAt);
            return (
              <section key={s.id} className={`jt-col st-${s.id}`} aria-label={s.label}>
                <h3><span className="dot" />{s.label}<span className="n">{col.length}</span></h3>
                {col.map((v) => {
                  const j = v.job!;
                  return (
                    <article key={v.id} className="jt-card">
                      <div className="jt-card-h">
                        <div>
                          <strong>{j.role || "Untitled role"}</strong>
                          <span>{j.company}</span>
                        </div>
                        {typeof v.score === "number" && <span className={`jt-score ${v.score >= 75 ? "hi" : v.score >= 55 ? "mid" : "lo"}`} title="Last ATS match score">{v.score}</span>}
                      </div>
                      <div className="jt-meta">
                        {j.appliedOn ? <span>Applied {fmtDate(j.appliedOn)}</span> : <span>Added {ago(v.createdAt)}</span>}
                        {j.link && <a href={href(j.link)} target="_blank" rel="noopener noreferrer nofollow">Job post ↗</a>}
                      </div>
                      <select className="b-sel jt-status" value={j.status} onChange={(e) => setStatus(v, e.target.value as JobStatus)} aria-label={`Status for ${versionName(v)}`}>
                        {STATUSES.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
                      </select>
                      {openNote === v.id ? (
                        <textarea className="textarea jt-notes" rows={3} autoFocus defaultValue={j.notes} placeholder="Recruiter name, interview date, salary discussed…"
                          onBlur={(e) => { updateVersion(v.id, { job: { notes: e.target.value } }); setOpenNote(""); refresh(); }} />
                      ) : (
                        <button className="jt-note-btn" onClick={() => setOpenNote(v.id)}>{j.notes ? j.notes : "+ Add a note"}</button>
                      )}
                      <div className="jt-card-f">
                        <Link className="btn btn-xs btn-ghost" href={`/resume-builder?v=${v.id}`} onClick={() => track("tracker_open_resume")}>Open resume <Arrow /></Link>
                        {(j.status === "applied" || j.status === "interview") && <Link className="btn btn-xs btn-ghost" href={`/interview-prep?v=${v.id}`} onClick={() => track("tracker_interview_prep")}>Interview prep</Link>}
                        <button className="icon-btn" aria-label={`Delete ${versionName(v)}`} onClick={() => del(v)}><Trash /></button>
                      </div>
                    </article>
                  );
                })}
              </section>
            );
          })}
        </div>
      )}

      {bases.length > 0 && (
        <div className="jt-bases">
          <h3>Your main {bases.length === 1 ? "resume" : "resumes"}</h3>
          <div className="jt-bases-list">
            {bases.map((v) => (
              <div key={v.id} className="jt-base">
                <div><strong>{versionName(v)}</strong><span>{v.resume.name || "No name yet"}{v.resume.title ? `, ${v.resume.title}` : ""} · edited {ago(v.updatedAt)}</span></div>
                <Link className="btn btn-xs btn-ghost" href={`/resume-builder?v=${v.id}`}>Open <Arrow /></Link>
              </div>
            ))}
          </div>
        </div>
      )}

      <p className="hint jt-privacy">Your job tracker is saved only in this browser, on this device. Nothing is uploaded.</p>
    </div>
  );
}
