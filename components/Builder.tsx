"use client";
import Link from "next/link";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import ResumePreview, { type ResumeStyle } from "./ResumePreview";
import ScaledResume from "./ScaledResume";
import { Arrow, Camera, Chat, Check, Close, Doc, Download, Eye, Gauge, Layout, Lock, Logo, Pen, Plus, Spark, Trash, Upload, Wordmark } from "./Icons";
import TemplateBrowser from "./TemplateBrowser";
import SpotlightCoach from "./SpotlightCoach";
import {
  type Education, type Experience, type Project, type Resume,
  DECLARATION, blankEducation, blankExperience, blankProject, emptyResume, fromImported, resumeToText, sampleResume, splitLines, splitSkills,
} from "@/lib/resume";
import { fileKind, resumeFilePayload } from "@/lib/fileText";
import { resumeToDocx } from "@/lib/docx";
import { type Version, type Working, MAX_VERSIONS, activeId, createBase, createVersion, ensureStore, loadStore, saveActive, setActive, updateVersion, versionName } from "@/lib/versions";
import { TEMPLATES, type FontSet, type TemplateId, getTemplate } from "@/lib/templates";
import { track } from "@/lib/track";
import { atsLeftToday, hasPremium, rewritesLeft, recordAts, recordRewrite } from "@/lib/usage";
import type { AtsResult } from "@/app/api/ats-score/route";
import type { RewriteResult } from "@/app/api/rewrite/route";
import type { ImportedResume } from "@/app/api/import/route";
import type { RecruiterRead } from "@/app/api/recruiter-read/route";
import ScorePanel, { type ScoreTab } from "./ScorePanel";

const KEY = "cvt_resume_v1";
const KEY_T = "cvt_template_v1";
const KEY_JD = "cvt_jd_v1";
const KEY_S = "cvt_style_v1";

const SWATCHES = ["#1c1d1f", "#16325c", "#2348e0", "#1d6fb8", "#0f766e", "#1f7a63", "#5b2a6e", "#8a2433", "#a4472b", "#8a6a1f"];
const FONTS: { id: FontSet; label: string }[] = [
  { id: "inter", label: "Inter" }, { id: "plex", label: "IBM Plex Sans" }, { id: "manrope", label: "Manrope" },
  { id: "dmsans", label: "DM Sans" }, { id: "general", label: "General Sans" }, { id: "source", label: "Source Serif + Inter" },
  { id: "garamond", label: "EB Garamond" }, { id: "lora", label: "Lora + DM Sans" }, { id: "baskerville", label: "Baskerville + Inter" },
  { id: "spectral", label: "Spectral" }, { id: "plexserif", label: "IBM Plex Serif" },
];

type Modal = null | "ats" | "rewrite" | "premium" | "limit-ats" | "limit-rw" | "limit-coach" | "templates" | "headshot" | "coach" | "import" | "version";

export default function Builder({ initialTemplate }: { initialTemplate?: string }) {
  const [r, setR] = useState<Resume>(() => sampleResume());
  const [tpl, setTplRaw] = useState<TemplateId>("modern");
  const [rs, setRs] = useState<ResumeStyle>({});
  // A new template starts from its own colour and type; spacing is the user's and carries over.
  const setTpl = (id: TemplateId) => { setTplRaw(id); setRs((s) => ({ density: s.density })); };
  const [jd, setJd] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [view, setView] = useState<"edit" | "preview">("edit");
  const [open, setOpen] = useState<string>("basics");
  const [modal, setModal] = useState<Modal>(null);
  const [premium, setPremium] = useState(false);
  const photoInput = useRef<HTMLInputElement>(null);
  const [photoErr, setPhotoErr] = useState("");

  const [ats, setAts] = useState<AtsResult | null>(null);
  const [atsBusy, setAtsBusy] = useState(false);
  const [atsErr, setAtsErr] = useState("");
  const [rr, setRr] = useState<RecruiterRead | null>(null);
  const [rrBusy, setRrBusy] = useState(false);
  const [rrErr, setRrErr] = useState("");
  const [scoreTab, setScoreTab] = useState<ScoreTab>("ats");

  const [rw, setRw] = useState<RewriteResult | null>(null);
  const [rwBusy, setRwBusy] = useState(false);
  const [rwErr, setRwErr] = useState("");
  const [rwPick, setRwPick] = useState<Record<string, boolean>>({});
  const coachActive = useRef(false);
  const importInput = useRef<HTMLInputElement>(null);
  const [impBusy, setImpBusy] = useState(false);
  const [impErr, setImpErr] = useState("");
  const [impDone, setImpDone] = useState<Resume | null>(null);

  /* ---- resume versions (one per job), kept in this browser ---- */
  const [vers, setVers] = useState<Version[]>([]);
  const [vActive, setVActive] = useState("");
  const [vForm, setVForm] = useState({ role: "", company: "", link: "", jd: "" });
  const [vErr, setVErr] = useState("");
  const [vMade, setVMade] = useState(false);
  const refreshVers = () => { const s = loadStore(); setVers(s?.list || []); setVActive(s?.active || ""); };
  const applyVersion = (v: Version, keepTemplate?: string) => {
    setR(v.resume);
    const t = keepTemplate || v.template;
    if (t && TEMPLATES.some((x) => x.id === t)) setTplRaw(t as TemplateId);
    setRs(keepTemplate ? {} : v.style || {});
    setJd(v.jd || "");
  };
  const working = (): Working => ({ resume: r, template: tpl, style: rs, jd });

  /* ---- load / save ---- */
  useEffect(() => {
    let live = true;
    (async () => {
      try {
        // The single-resume keys are the working copy; the versions store is the source of truth once it exists.
        const url = new URL(window.location.href);
        const want = url.searchParams.get("v");
        const exSlug = url.searchParams.get("example");
        // A resume example opens as its own version, so the user's own resume is never overwritten.
        const ex = exSlug ? (await import("@/lib/examples")).getExample(exSlug) : undefined;
        if (!live) return;
        const saved = localStorage.getItem(KEY);
        const st = localStorage.getItem(KEY_S);
        const firstVisit = !saved && !loadStore();
        const store = ensureStore({
          resume: saved ? JSON.parse(saved) : ex && firstVisit ? ex.resume : sampleResume(),
          template: localStorage.getItem(KEY_T) || (ex && firstVisit ? ex.template : "modern"),
          style: st ? JSON.parse(st) : {},
          jd: localStorage.getItem(KEY_JD) || "",
        });
        let v = (want && setActive(want)) || store.list.find((x) => x.id === store.active) || store.list[0];
        if (ex && !firstVisit) {
          v = createBase({ resume: ex.resume, template: ex.template, style: {}, jd: "" }, `Example: ${ex.role}`) || v;
        }
        if (ex) track("example_open", { slug: ex.slug, first_visit: firstVisit });
        applyVersion(v, ex ? undefined : initialTemplate || url.searchParams.get("template") || undefined);
        if (want || exSlug) { url.searchParams.delete("v"); url.searchParams.delete("example"); window.history.replaceState(null, "", url.pathname + url.search); }
        refreshVers();
      } catch { /* ignore corrupt storage */ }
      setPremium(hasPremium());
      setLoaded(true);
    })();
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialTemplate]);

  useEffect(() => {
    if (!loaded) return;
    const t = setTimeout(() => {
      try { localStorage.setItem(KEY, JSON.stringify(r)); localStorage.setItem(KEY_T, tpl); localStorage.setItem(KEY_JD, jd); localStorage.setItem(KEY_S, JSON.stringify(rs)); } catch { /* ignore */ }
      saveActive({ resume: r, template: tpl, style: rs, jd });
    }, 300);
    return () => clearTimeout(t);
  }, [r, tpl, jd, rs, loaded]);

  const switchVersion = (id: string) => {
    saveActive(working());
    const v = setActive(id);
    if (!v) return;
    applyVersion(v);
    refreshVers();
    track("version_switch", { has_job: !!v.job });
  };
  const openNewVersion = (from: string) => {
    saveActive(working());
    setVForm({ role: r.title || "", company: "", link: "", jd: "" });
    setVErr(""); setVMade(false); setModal("version");
    track("version_new_open", { from });
  };
  const makeVersion = () => {
    if (!vForm.role.trim() || !vForm.company.trim()) { setVErr("Add the job title and company, so you can find this version later."); return; }
    const v = createVersion({ ...working(), jd: vForm.jd.trim() }, { role: vForm.role.trim(), company: vForm.company.trim(), link: vForm.link.trim() });
    if (!v) { setVErr(`You can keep up to ${MAX_VERSIONS} versions. Delete old ones in the job tracker first.`); return; }
    setJd(v.jd);
    refreshVers();
    setVMade(true);
    track("version_create", { has_jd: !!v.jd });
  };

  const set = <K extends keyof Resume>(k: K, v: Resume[K]) => setR((p) => ({ ...p, [k]: v }));
  const updList = <T extends { id: string }>(k: "experience" | "education" | "projects", id: string, patch: Partial<T>) =>
    setR((p) => ({ ...p, [k]: (p[k] as unknown as T[]).map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
  const delList = (k: "experience" | "education" | "projects", id: string) =>
    setR((p) => ({ ...p, [k]: (p[k] as { id: string }[]).filter((x) => x.id !== id) }));

  const tdef = getTemplate(tpl);
  const locked = tdef.premium && !premium;
  const stepTpl = (d: number) => {
    const i = TEMPLATES.findIndex((x) => x.id === tdef.id);
    setTpl(TEMPLATES[(i + d + TEMPLATES.length) % TEMPLATES.length].id);
  };

  /* ---- photo: centre-crop to a square and shrink in the browser, so it never leaves the device ---- */
  const pickPhoto = () => { setPhotoErr(""); photoInput.current?.click(); };
  const onPhoto = async (f: File | undefined) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) { setPhotoErr("Please choose an image file (JPG or PNG)."); return; }
    try {
      set("photo", await squarePhoto(f));
      setPhotoErr("");
      track("photo_added", { template: tpl });
    } catch { setPhotoErr("We couldn't read that image. Try a JPG or PNG."); }
  };

  /* ---- printing: side-column templates paint their column colour on the page itself (every page) ---- */
  useEffect(() => {
    const html = document.documentElement;
    const before = () => {
      const el = document.querySelector<HTMLElement>(".print-area .resume");
      if (!el) return;
      const cs = getComputedStyle(el);
      const page = cs.getPropertyValue("--page-bg").trim() || "#fff";
      const side = el.classList.contains("has-side") ? cs.getPropertyValue("--side-bg").trim() : "";
      html.style.setProperty("--print-page", page);
      html.style.setProperty("--print-side-bg", side || page);
      html.style.setProperty("--print-side-w", side ? cs.getPropertyValue("--side-w") : "0px");
      html.style.setProperty("--print-dir", el.classList.contains("L-profile") ? "270deg" : "90deg");
      html.dataset.printSide = "1";
    };
    const after = () => { delete html.dataset.printSide; };
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => { window.removeEventListener("beforeprint", before); window.removeEventListener("afterprint", after); };
  }, []);

  /* ---- completeness meter (local, instant, free) ---- */
  const completeness = useMemo(() => {
    const checks = [
      !!r.name, !!r.email, !!r.phone, !!r.title,
      r.summary.split(/\s+/).filter(Boolean).length >= 20,
      r.experience.some((e) => splitLines(e.bullets).length >= 2) || r.projects.some((p) => splitLines(p.bullets).length >= 1),
      r.education.some((e) => e.degree && e.school),
      splitSkills(r.skills).length >= 6,
      !/\b(i|my|me)\b/i.test(r.summary),
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }, [r]);

  /* ---- actions ---- */
  const download = () => {
    if (locked) { setModal("premium"); track("premium_gate", { template: tdef.id }); return; }
    track("template_download", { template: tdef.id, premium: tdef.premium, photo: !!(tdef.photo && r.photo), custom_colour: !!rs.accent, custom_font: !!rs.font, density: rs.density ?? "normal" });
    const prev = document.title;
    document.title = `${(r.name || "Resume").replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "_")}_Resume`;
    window.print();
    setTimeout(() => { document.title = prev; }, 500);
  };

  /* Word (.docx): one clean ATS-friendly layout, free with every template. */
  const downloadWord = () => {
    track("docx_download", { template: tdef.id });
    const url = URL.createObjectURL(resumeToDocx(r, rs.accent ?? tdef.accent));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(r.name || "Resume").replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "_") || "Resume"}_Resume.docx`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  /* ---- import an existing resume (PDF or Word) ---- */
  const startImport = (from: string) => {
    const hasOwn = !!r.name.trim() && r.name !== sampleResume().name;
    if (hasOwn && !confirm("Importing replaces what's in the builder now. Continue?")) return;
    track("import_open", { from });
    importInput.current?.click();
  };
  const onImportFile = async (f: File | undefined) => {
    if (!f) return;
    setModal("import"); setImpErr(""); setImpDone(null); setImpBusy(true);
    const kind = fileKind(f);
    try {
      const payload = await resumeFilePayload(f);
      const res = await fetch("/api/import", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      const next = fromImported(data as ImportedResume, r.photo);
      setR(next);
      setImpDone(next);
      setOpen("basics");
      track("import_done", { kind, jobs: next.experience.filter((e) => e.role || e.company).length });
    } catch (e) {
      setImpErr((e as Error).message);
      track("import_fail", { kind });
    } finally { setImpBusy(false); }
  };

  const openCoach = (from: string) => { setModal("coach"); track("coach_open", { from }); };
  const closeModal = () => {
    if (modal === "coach" && coachActive.current && !confirm("Leave coaching? Lines you've added stay on your resume.")) return;
    coachActive.current = false;
    setModal(null);
  };

  /** One check = both scores, run side by side: ATS (software) and recruiter read (human skim). */
  const runAts = useCallback(async (tab: ScoreTab = "ats") => {
    if (atsLeftToday() <= 0) { setModal("limit-ats"); return; }
    setModal("ats"); setScoreTab(tab);
    setAts(null); setAtsErr(""); setAtsBusy(true);
    setRr(null); setRrErr(""); setRrBusy(true);
    const body = JSON.stringify({ resumeText: resumeToText(r), jobDescription: jd });
    const call = async (url: string) => {
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      return data;
    };
    const a = call("/api/ats-score")
      .then((d: AtsResult) => { setAts(d); updateVersion(activeId(), { score: d.score }); return true; })
      .catch((e) => { setAtsErr((e as Error).message); return false; })
      .finally(() => setAtsBusy(false));
    const b = call("/api/recruiter-read")
      .then((d: RecruiterRead) => { setRr(d); return true; })
      .catch((e) => { setRrErr((e as Error).message); return false; })
      .finally(() => setRrBusy(false));
    const [okA, okB] = await Promise.all([a, b]);
    if (okA || okB) { recordAts(); track("score_check", { ats: okA, recruiter: okB, has_jd: !!jd }); }
  }, [r, jd]);

  const runRewrite = useCallback(async () => {
    if (rewritesLeft() <= 0) { setModal("limit-rw"); return; }
    setModal("rewrite"); setRw(null); setRwErr(""); setRwBusy(true);
    const exp = r.experience.filter((e) => e.role || e.company || e.bullets);
    const proj = r.projects.filter((p) => p.name || p.bullets);
    try {
      const res = await fetch("/api/rewrite", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: r.title, summary: r.summary,
          experience: exp.map((e) => ({ role: e.role, company: e.company, bullets: splitLines(e.bullets) })),
          projects: proj.map((p) => ({ name: p.name, bullets: splitLines(p.bullets) })),
          skills: splitSkills(r.skills), jobDescription: jd,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      recordRewrite();
      setRw(data);
      const pick: Record<string, boolean> = { summary: true, skills: true };
      exp.forEach((e) => { pick["e:" + e.id] = true; });
      proj.forEach((p) => { pick["p:" + p.id] = true; });
      setRwPick(pick);
    } catch (e) { setRwErr((e as Error).message); } finally { setRwBusy(false); }
  }, [r, jd]);

  const applyRewrite = () => {
    if (!rw) return;
    const exp = r.experience.filter((e) => e.role || e.company || e.bullets);
    const proj = r.projects.filter((p) => p.name || p.bullets);
    setR((p) => ({
      ...p,
      summary: rwPick.summary ? rw.summary : p.summary,
      skills: rwPick.skills && rw.skills.length ? rw.skills.join(", ") : p.skills,
      experience: p.experience.map((e) => {
        const i = exp.findIndex((x) => x.id === e.id);
        return i >= 0 && rwPick["e:" + e.id] && rw.experience[i] ? { ...e, bullets: rw.experience[i].bullets.join("\n") } : e;
      }),
      projects: p.projects.map((pr) => {
        const i = proj.findIndex((x) => x.id === pr.id);
        return i >= 0 && rwPick["p:" + pr.id] && rw.projects[i] ? { ...pr, bullets: rw.projects[i].bullets.join("\n") } : pr;
      }),
    }));
    setModal(null);
  };

  return (
    <div className="builder">
      {/* app bar */}
      <header className="b-bar">
        <Link className="brand" href="/" aria-label="CV Tweak home"><span className="mk"><Logo /></span><Wordmark className="hide-xs" /></Link>
        <div className="b-meter" title="How complete your resume is">
          <span className="b-meter-track"><span style={{ width: `${completeness}%` }} /></span>
          <span className="mono">{completeness}% complete</span>
        </div>
        <div className="b-actions">
          <button className="btn btn-accent btn-sm" onClick={() => openCoach("app_bar")}><Chat /> <span className="hide-sm">Spotlight Coach</span></button>
          <button className="btn btn-ghost btn-sm" onClick={() => runAts()}><Gauge /> <span className="hide-sm">ATS score</span></button>
          <button className="btn btn-ghost btn-sm ai-btn" onClick={runRewrite}><Spark /> <span className="hide-sm">AI rewrite</span></button>
          <button className="btn btn-ghost btn-sm" onClick={downloadWord} title="Download as a Word file (.docx)" aria-label="Download Word file"><Doc /> <span className="hide-sm">Word</span></button>
          <button className="btn btn-ink btn-sm" onClick={download}>{locked ? <Lock /> : <Download />} <span className="hide-xs">Download PDF</span></button>
        </div>
      </header>

      <div className={`b-body view-${view}`}>
        {/* ---- form ---- */}
        <div className="b-form">
          <div className="b-intro">
            <h1>Free resume builder</h1>
            <p>Your resume saves automatically in this browser. Nothing to sign up for.</p>
            <div className="b-intro-actions">
              <button className="btn btn-xs btn-accent" onClick={() => startImport("intro")}><Upload /> Import my resume</button>
              <button className="btn btn-xs btn-ghost" onClick={() => { if (confirm("Clear everything and start blank?")) setR(emptyResume()); }}>Start blank</button>
              <button className="btn btn-xs btn-ghost" onClick={() => { if (confirm("Replace your resume with the example?")) setR(sampleResume()); }}>Load example</button>
            </div>
          </div>

          {vers.length > 0 && (
            <div className="b-ver">
              <label className="b-ver-pick">
                <span>Editing</span>
                <select className="b-sel" value={vActive} onChange={(e) => switchVersion(e.target.value)} aria-label="Resume version">
                  {vers.map((v) => <option key={v.id} value={v.id}>{versionName(v)}{v.job ? "" : " (main)"}</option>)}
                </select>
              </label>
              <button className="btn btn-xs btn-ghost" onClick={() => openNewVersion("version_bar")}><Plus /> New version for a job</button>
              <Link className="btn btn-xs btn-ghost" href="/job-tracker" onClick={() => saveActive(working())}>Job tracker <Arrow /></Link>
            </div>
          )}

          <div className="b-jd">
            <div className="b-jd-h"><Spark /><strong>Tailor to a job</strong><span className="pill">optional</span></div>
            <textarea className="textarea" rows={3} value={jd} placeholder="Paste the job description you're applying for. Your ATS score and AI rewrite will match it." onChange={(e) => setJd(e.target.value)} />
          </div>

          <Section open={open} setOpen={setOpen} id="basics" title="Contact details" done={!!(r.name && r.email && r.phone)}>
            <div className="b-photo">
              <button type="button" className="b-photo-img" onClick={pickPhoto} aria-label={r.photo ? "Change photo" : "Add photo"}>
                {r.photo ? <img src={r.photo} alt="" /> : <Camera />}
              </button>
              <div className="b-photo-body">
                <strong>Photo <span className="pill">optional</span></strong>
                <p className="hint">Shown on photo templates. Common for jobs in India and the Gulf; leave it out for the US, UK and Canada.</p>
                <div className="b-photo-actions">
                  <button type="button" className="btn btn-xs btn-ghost" onClick={pickPhoto}><Upload /> {r.photo ? "Change" : "Upload photo"}</button>
                  {r.photo && <button type="button" className="btn btn-xs btn-ghost" onClick={() => set("photo", undefined)}><Trash /> Remove</button>}
                  <button type="button" className="btn btn-xs btn-ghost ai-btn" onClick={() => { setModal("headshot"); track("headshot_click", { from: "photo_field", template: tpl }); }}><Spark /> AI headshot</button>
                </div>
                {photoErr && <p className="notice err">{photoErr}</p>}
              </div>
            </div>
            <div className="grid2">
              <F label="Full name" value={r.name} onChange={(v) => set("name", v)} placeholder="Priya Sharma" />
              <F label="Job title you want" value={r.title} onChange={(v) => set("title", v)} placeholder="Data Analyst" />
              <F label="Email" type="email" value={r.email} onChange={(v) => set("email", v)} placeholder="priya@email.com" />
              <F label="Phone" value={r.phone} onChange={(v) => set("phone", v)} placeholder="+91 98765 43210" />
              <F label="City, State" value={r.location} onChange={(v) => set("location", v)} placeholder="Pune, Maharashtra" />
              <F label="Links" value={r.links} onChange={(v) => set("links", v)} placeholder="linkedin.com/in/you · github.com/you" />
            </div>
          </Section>

          <Section open={open} setOpen={setOpen} id="summary" title="Professional summary" done={r.summary.split(/\s+/).filter(Boolean).length >= 20}>
            <T label="Summary" value={r.summary} onChange={(v) => set("summary", v)} rows={4} placeholder="2–3 sentences: who you are, your strongest skills, and what you want to do next." hint="Tip: skip 'I' and clichés like 'hardworking'. Lead with skills and results." />
          </Section>

          <Section open={open} setOpen={setOpen} id="experience" title="Work experience & internships" done={r.experience.some((e) => splitLines(e.bullets).length >= 2)}>
            {r.experience.map((e: Experience, i) => (
              <div className="b-item" key={e.id}>
                <div className="b-item-h"><span className="mono">#{i + 1}</span><button className="icon-btn" aria-label="Remove" onClick={() => delList("experience", e.id)}><Trash /></button></div>
                <div className="grid2">
                  <F label="Role" value={e.role} onChange={(v) => updList<Experience>("experience", e.id, { role: v })} placeholder="Software Engineer Intern" />
                  <F label="Company" value={e.company} onChange={(v) => updList<Experience>("experience", e.id, { company: v })} placeholder="Infosys" />
                  <F label="Start" value={e.start} onChange={(v) => updList<Experience>("experience", e.id, { start: v })} placeholder="Jun 2024" />
                  <F label="End" value={e.end} onChange={(v) => updList<Experience>("experience", e.id, { end: v })} placeholder="Present" />
                  <F label="Location" value={e.location} onChange={(v) => updList<Experience>("experience", e.id, { location: v })} placeholder="Hyderabad / Remote" wide />
                </div>
                <T label="What you did (one point per line)" value={e.bullets} onChange={(v) => updList<Experience>("experience", e.id, { bullets: v })} rows={4} placeholder={"Built …, which reduced … by …\nLed …"} hint="Start each line with an action verb. Add a number wherever you can." />
              </div>
            ))}
            <button className="btn btn-ghost btn-sm add" onClick={() => set("experience", [...r.experience, blankExperience()])}><Plus /> Add experience</button>
          </Section>

          <Section open={open} setOpen={setOpen} id="projects" title="Projects" done={r.projects.some((p) => p.name)}>
            {r.projects.map((p: Project, i) => (
              <div className="b-item" key={p.id}>
                <div className="b-item-h"><span className="mono">#{i + 1}</span><button className="icon-btn" aria-label="Remove" onClick={() => delList("projects", p.id)}><Trash /></button></div>
                <div className="grid2">
                  <F label="Project name" value={p.name} onChange={(v) => updList<Project>("projects", p.id, { name: v })} placeholder="College Attendance App" />
                  <F label="Link" value={p.link} onChange={(v) => updList<Project>("projects", p.id, { link: v })} placeholder="github.com/you/project" />
                </div>
                <T label="What it does / your role (one point per line)" value={p.bullets} onChange={(v) => updList<Project>("projects", p.id, { bullets: v })} rows={3} />
              </div>
            ))}
            <button className="btn btn-ghost btn-sm add" onClick={() => set("projects", [...r.projects, blankProject()])}><Plus /> Add project</button>
            <p className="hint">Freshers: projects are your experience. Include 2–3 strong ones.</p>
          </Section>

          <Section open={open} setOpen={setOpen} id="education" title="Education" done={r.education.some((e) => e.degree && e.school)}>
            {r.education.map((e: Education, i) => (
              <div className="b-item" key={e.id}>
                <div className="b-item-h"><span className="mono">#{i + 1}</span><button className="icon-btn" aria-label="Remove" onClick={() => delList("education", e.id)}><Trash /></button></div>
                <div className="grid2">
                  <F label="Degree" value={e.degree} onChange={(v) => updList<Education>("education", e.id, { degree: v })} placeholder="B.Com" />
                  <F label="College / University" value={e.school} onChange={(v) => updList<Education>("education", e.id, { school: v })} placeholder="Christ University" />
                  <F label="Start" value={e.start} onChange={(v) => updList<Education>("education", e.id, { start: v })} placeholder="2021" />
                  <F label="End" value={e.end} onChange={(v) => updList<Education>("education", e.id, { end: v })} placeholder="2024" />
                  <F label="CGPA / %" value={e.score} onChange={(v) => updList<Education>("education", e.id, { score: v })} placeholder="CGPA 8.2" wide />
                </div>
              </div>
            ))}
            <button className="btn btn-ghost btn-sm add" onClick={() => set("education", [...r.education, blankEducation()])}><Plus /> Add education</button>
          </Section>

          <Section open={open} setOpen={setOpen} id="skills" title="Skills & certifications" done={splitSkills(r.skills).length >= 6}>
            <T label="Skills (comma separated)" value={r.skills} onChange={(v) => set("skills", v)} rows={3} placeholder="Excel, Tally, GST filing, SQL, Communication" hint="Use the exact words from the job description where they're true for you." />
            <T label="Certifications (one per line)" value={r.certifications} onChange={(v) => set("certifications", v)} rows={3} />
          </Section>

          <Section open={open} setOpen={setOpen} id="more" title="More sections" done={!!(r.achievements || r.languages || r.volunteering || r.interests || r.personal || r.declaration)}>
            <T label="Achievements & awards (one per line)" value={r.achievements ?? ""} onChange={(v) => set("achievements", v)} rows={3} placeholder={"Ranked 2nd of 120 in the state-level hackathon\nEmployee of the Quarter, Q1 2024"} hint="Awards, ranks, scholarships, competitions. Numbers make them land." />
            <div className="grid2">
              <F label="Languages" value={r.languages ?? ""} onChange={(v) => set("languages", v)} placeholder="English (fluent), Hindi, Tamil" />
              <F label="Interests" value={r.interests ?? ""} onChange={(v) => set("interests", v)} placeholder="Chess, trekking, open-source" />
            </div>
            <T label="Volunteering (one per line)" value={r.volunteering ?? ""} onChange={(v) => set("volunteering", v)} rows={2} placeholder="Taught spreadsheet basics to 40 students at a weekend NGO programme" />
            <T label="Personal details (one per line)" value={r.personal ?? ""} onChange={(v) => set("personal", v)} rows={3} placeholder={"Date of birth: 14 March 2001\nNationality: Indian\nPassport: Available"} hint="Only add these when an employer or country asks for them, such as many Gulf and government applications." />
            <label className="b-check">
              <input type="checkbox" checked={!!r.declaration} onChange={(e) => set("declaration", e.target.checked ? DECLARATION : "")} />
              <span>Add a declaration <span className="hint">(expected by many government, PSU and Gulf employers)</span></span>
            </label>
            {!!r.declaration && <T label="Declaration" value={r.declaration} onChange={(v) => set("declaration", v)} rows={2} />}
          </Section>

          <div className="b-upsell">
            <Chat />
            <div>
              <strong>Underselling yourself?</strong>
              <p>Spotlight Coach asks you a few smart questions about your work, picked for the job you want, and turns your answers into lines recruiters notice. Your first session is free.</p>
            </div>
            <div className="b-upsell-act">
              <button className="btn btn-accent btn-sm" onClick={() => openCoach("upsell")}>Start coaching</button>
              <button className="btn btn-ghost btn-sm" onClick={runRewrite}><Spark /> Quick AI rewrite</button>
            </div>
          </div>
        </div>

        {/* ---- preview ---- */}
        <div className="b-preview">
          <div className="b-tplbar">
            <button className="b-tplstep" onClick={() => stepTpl(-1)} aria-label="Previous template"><Arrow className="flip" /></button>
            <button className="b-tplbtn" onClick={() => setModal("templates")}>
              <Layout /> <span className="b-tplname">{tdef.name}</span>
              {tdef.premium && !premium ? <span className="pill gold"><Lock /> Premium</span> : !tdef.premium ? <span className="pill green">Free</span> : null}
              <span className="b-tplall">All {TEMPLATES.length} templates</span>
            </button>
            <button className="b-tplstep" onClick={() => stepTpl(1)} aria-label="Next template"><Arrow /></button>
          </div>
          <div className="b-style" aria-label="Customise">
            <div className="b-swatches" role="radiogroup" aria-label="Colour">
              <button type="button" className={`b-sw b-sw-def${!rs.accent ? " on" : ""}`} style={{ background: tdef.accent }} onClick={() => setRs({ ...rs, accent: undefined })} aria-label="Template colour" title="Template colour" />
              {SWATCHES.filter((c) => c !== tdef.accent).map((c) => (
                <button type="button" key={c} className={`b-sw${rs.accent === c ? " on" : ""}`} style={{ background: c }} onClick={() => setRs({ ...rs, accent: c })} aria-label={`Colour ${c}`} />
              ))}
            </div>
            <select className="b-sel" value={rs.font ?? ""} onChange={(e) => setRs({ ...rs, font: (e.target.value || undefined) as FontSet | undefined })} aria-label="Font">
              <option value="">Font: template default</option>
              {FONTS.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
            </select>
            <div className="b-seg" role="radiogroup" aria-label="Spacing">
              {(["compact", "normal", "airy"] as const).map((d) => (
                <button type="button" key={d} className={(rs.density ?? "normal") === d ? "on" : ""} onClick={() => setRs({ ...rs, density: d })}>{d === "airy" ? "Spacious" : d === "compact" ? "Compact" : "Normal"}</button>
              ))}
            </div>
          </div>
          <div className="b-paper">
            <ScaledResume resume={r} template={tpl} watermark={locked} style={rs} />
          </div>
          {tdef.photo && !r.photo && (
            <div className="b-photobar">
              <Camera /> <span><strong>{tdef.name}</strong> is designed around a photo. Add yours, or create one with AI.</span>
              <button className="btn btn-xs btn-ghost" onClick={pickPhoto}>Add photo</button>
              <button className="btn btn-xs btn-accent" onClick={() => { setModal("headshot"); track("headshot_click", { from: "photo_bar", template: tpl }); }}><Spark /> AI headshot</button>
            </div>
          )}
          {locked && (
            <div className="b-lockbar"><Lock /> <span><strong>{tdef.name}</strong> is a premium template. Preview it free; download with any pack.</span> <Link href="/pricing" className="btn btn-xs btn-ink">See packs</Link></div>
          )}
        </div>
      </div>

      {/* mobile toggle */}
      <div className="b-switch">
        <button className={view === "edit" ? "on" : ""} onClick={() => setView("edit")}><Pen /> Edit</button>
        <button className={view === "preview" ? "on" : ""} onClick={() => setView("preview")}><Eye /> Preview</button>
      </div>

      <input ref={importInput} type="file" accept=".pdf,.docx,.doc,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword" hidden onChange={(e) => { onImportFile(e.target.files?.[0]); e.target.value = ""; }} />
      <input ref={photoInput} type="file" accept="image/*" hidden onChange={(e) => { onPhoto(e.target.files?.[0]); e.target.value = ""; }} />

      {/* print-only full-size resume */}
      {/* Client-only: its h1/h2 are for the PDF, and would give the page a second H1 in the server HTML. */}
      {loaded && <div className="print-area" aria-hidden="true"><ResumePreview resume={r} template={tpl} watermark={locked} style={rs} headings /></div>}

      {/* ---- modals ---- */}
      {modal && (
        <div className="modal-bg" onClick={() => !atsBusy && !rrBusy && !rwBusy && !impBusy && modal !== "coach" && setModal(null)}>
          <div className={`modal${modal === "templates" ? " modal-wide" : ""}`} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <button className="modal-x icon-btn" aria-label="Close" onClick={closeModal}><Close /></button>

            {modal === "coach" && (
              <SpotlightCoach
                resume={r} jd={jd} setJd={setJd}
                apply={(fn) => setR(fn)}
                setActive={(v) => { coachActive.current = v; }}
                onLimit={() => setModal("limit-coach")}
                onCheckScore={() => { coachActive.current = false; runAts(); }}
                onClose={() => { coachActive.current = false; setModal(null); }}
              />
            )}

            {modal === "import" && (
              <>
                {impBusy && (
                  <>
                    <h2 className="modal-t">Importing your resume</h2>
                    <Loading text="Reading your file and filling in each section. This takes about 15–30 seconds…" />
                  </>
                )}
                {impErr && (
                  <>
                    <h2 className="modal-t">We couldn&apos;t import that file</h2>
                    <p className="notice err" style={{ marginTop: 18 }}>{impErr}</p>
                    <div className="modal-foot">
                      <button className="btn btn-accent" onClick={() => importInput.current?.click()}><Upload /> Try another file</button>
                      <button className="btn btn-ghost" onClick={() => setModal(null)}>Close</button>
                    </div>
                  </>
                )}
                {impDone && (
                  <>
                    <p className="tag">Imported</p>
                    <h2 className="modal-t">Your resume is <em className="em-accent">in</em></h2>
                    <ul className="imp-sum">
                      {(() => {
                        const n = (k: number, one: string, many: string) => `${k} ${k === 1 ? one : many}`;
                        const jobs = impDone.experience.filter((e) => e.role || e.company).length;
                        const edu = impDone.education.filter((e) => e.degree || e.school).length;
                        const skills = splitSkills(impDone.skills).length;
                        return [
                          impDone.name && <li key="n"><Check /> {impDone.name}{impDone.title ? `, ${impDone.title}` : ""}</li>,
                          jobs > 0 && <li key="j"><Check /> {n(jobs, "job or internship", "jobs and internships")}</li>,
                          edu > 0 && <li key="e"><Check /> {n(edu, "education entry", "education entries")}</li>,
                          impDone.projects.length > 0 && <li key="p"><Check /> {n(impDone.projects.length, "project", "projects")}</li>,
                          skills > 0 && <li key="s"><Check /> {n(skills, "skill", "skills")}</li>,
                        ];
                      })()}
                    </ul>
                    <p className="hint" style={{ marginTop: 12 }}>We copied your words exactly. Give it a quick look: files sometimes mix up dates or split a line in two.</p>
                    <div className="modal-foot">
                      <button className="btn btn-accent" onClick={() => openCoach("import_done")}><Chat /> Improve it with Spotlight Coach</button>
                      <button className="btn btn-ghost" onClick={() => runAts()}><Gauge /> Check ATS score</button>
                      <button className="btn btn-ghost" onClick={() => setModal(null)}>Review it myself</button>
                    </div>
                  </>
                )}
              </>
            )}

            {modal === "version" && !vMade && (
              <>
                <p className="tag">Applying somewhere?</p>
                <h2 className="modal-t">Make a version <em className="em-accent">for this job</em></h2>
                <p className="modal-sub">We copy your current resume so you can tailor it for this job without touching the original. It shows up in your job tracker too.</p>
                <div className="grid2" style={{ marginTop: 18 }}>
                  <F label="Job title" value={vForm.role} onChange={(v) => setVForm({ ...vForm, role: v })} placeholder="Data Analyst" />
                  <F label="Company" value={vForm.company} onChange={(v) => setVForm({ ...vForm, company: v })} placeholder="Swiggy" />
                </div>
                <F label="Job link (optional)" value={vForm.link} onChange={(v) => setVForm({ ...vForm, link: v })} placeholder="naukri.com/job-listings-…" wide />
                <T label="Job description (optional, recommended)" value={vForm.jd} onChange={(v) => setVForm({ ...vForm, jd: v })} rows={4} placeholder="Paste the job description. Your ATS match score, AI rewrite and Spotlight Coach will use it." />
                {vErr && <p className="notice err" style={{ marginTop: 12 }}>{vErr}</p>}
                <div className="modal-foot">
                  <button className="btn btn-accent" onClick={makeVersion}><Plus /> Create version</button>
                  <button className="btn btn-ghost" onClick={() => setModal(null)}>Cancel</button>
                </div>
              </>
            )}
            {modal === "version" && vMade && (
              <>
                <p className="tag">Version created</p>
                <h2 className="modal-t">Now tailor it for <em className="em-accent">{vForm.company}</em></h2>
                <p className="modal-sub">You&apos;re editing the new version. Your other versions stay as they were.{vForm.jd.trim() ? " Check how well you match this job, then close the gaps." : " Add the job description in “Tailor to a job” for a sharper match."}</p>
                <div className="modal-foot">
                  {vForm.jd.trim() && <button className="btn btn-accent" onClick={() => runAts()}><Gauge /> Check my match score</button>}
                  <button className={`btn ${vForm.jd.trim() ? "btn-ghost" : "btn-accent"}`} onClick={() => openCoach("version_created")}><Chat /> Tailor with Spotlight Coach</button>
                  <button className="btn btn-ghost" onClick={() => setModal(null)}>Edit it myself</button>
                </div>
              </>
            )}

            {modal === "templates" && (
              <>
                <h2 className="modal-h">Choose a template</h2>
                <p className="modal-sub">Every design is ATS-safe. Your content carries over instantly.</p>
                <TemplateBrowser dense selected={tpl} unlocked={premium} onPick={(id) => { setTpl(id); setModal(null); }} />
              </>
            )}

            {modal === "headshot" && (
              <>
                <p className="tag">Coming soon</p>
                <h2 className="modal-t">A studio headshot from <em className="em-accent">your selfies</em></h2>
                <p style={{ marginTop: 12, color: "var(--muted)" }}>
                  Upload a few everyday photos and get a professional headshot for your resume, LinkedIn and Naukri: clean background, good light, formal look.
                  It launches soon, and every pack bought before launch includes it at no extra cost.
                </p>
                <div className="modal-foot">
                  <Link href="/pricing" className="btn btn-accent" onClick={() => track("headshot_to_pricing", { template: tpl })}>See packs <Arrow /></Link>
                  <button className="btn btn-ghost" onClick={() => { setModal(null); pickPhoto(); }}><Upload /> Use my own photo</button>
                </div>
              </>
            )}

            {modal === "ats" && (
              <>
                <h2 className="modal-t">{jd ? "Your match for this job" : "How your resume reads"}</h2>
                {!jd && <p className="hint" style={{ marginTop: 6 }}>Tip: paste a job description in &ldquo;Tailor to a job&rdquo; for a sharper, job-specific score.</p>}
                <ScorePanel ats={{ data: ats, busy: atsBusy, err: atsErr }} rr={{ data: rr, busy: rrBusy, err: rrErr }} tab={scoreTab} setTab={(t) => { setScoreTab(t); track("score_tab", { tab: t }); }} />
                {(ats || rr) && !atsBusy && !rrBusy && <div className="modal-foot"><button className="btn btn-accent" onClick={() => openCoach("ats_report")}><Chat /> Improve it with Spotlight Coach</button><button className="btn btn-ghost" onClick={runRewrite}><Spark /> Quick AI rewrite</button><button className="btn btn-ghost" onClick={() => setModal(null)}>Back to editing</button></div>}
              </>
            )}

            {modal === "rewrite" && (
              <>
                <h2 className="modal-t">{rw ? "Review the suggestions" : "Rewriting your resume"}</h2>
                {rwBusy && <Loading text={jd ? "Tailoring every section to the job…" : "Sharpening every section…"} />}
                {rwErr && <p className="notice err" style={{ marginTop: 18 }}>{rwErr}</p>}
                {rw && (
                  <div className="rw">
                    {rw.notes.length > 0 && <div className="notice ok"><strong>Before you accept:</strong><ul>{rw.notes.map((n, i) => <li key={i}>{n}</li>)}</ul></div>}
                    <RwBlock title="Summary" on={rwPick.summary} toggle={() => setRwPick({ ...rwPick, summary: !rwPick.summary })} before={[r.summary]} after={[rw.summary]} />
                    {r.experience.filter((e) => e.role || e.company || e.bullets).map((e, i) => (
                      <RwBlock key={e.id} title={`${e.role || "Role"}${e.company ? ", " + e.company : ""}`} on={rwPick["e:" + e.id]} toggle={() => setRwPick({ ...rwPick, ["e:" + e.id]: !rwPick["e:" + e.id] })} before={splitLines(e.bullets)} after={rw.experience[i]?.bullets || []} />
                    ))}
                    {r.projects.filter((p) => p.name || p.bullets).map((p, i) => (
                      <RwBlock key={p.id} title={p.name || "Project"} on={rwPick["p:" + p.id]} toggle={() => setRwPick({ ...rwPick, ["p:" + p.id]: !rwPick["p:" + p.id] })} before={splitLines(p.bullets)} after={rw.projects[i]?.bullets || []} />
                    ))}
                    {rw.skills.length > 0 && <RwBlock title="Skills (reordered by relevance)" on={rwPick.skills} toggle={() => setRwPick({ ...rwPick, skills: !rwPick.skills })} before={[splitSkills(r.skills).join(", ")]} after={[rw.skills.join(", ")]} />}
                    <div className="modal-foot"><button className="btn btn-accent" onClick={applyRewrite}><Check /> Apply selected changes</button><button className="btn btn-ghost" onClick={() => setModal(null)}>Keep my version</button></div>
                  </div>
                )}
              </>
            )}

            {(modal === "premium" || modal === "limit-rw" || modal === "limit-ats" || modal === "limit-coach") && (
              <>
                <p className="tag">{modal === "premium" ? "Premium template" : "You've used your free allowance"}</p>
                <h2 className="modal-t">
                  {modal === "premium" && <>Download <em className="em-accent">{tdef.name}</em> with any pack</>}
                  {modal === "limit-rw" && <>Get more <em className="em-accent">AI rewrites</em></>}
                  {modal === "limit-ats" && <>That&apos;s today&apos;s 3 free <em className="em-accent">ATS checks</em></>}
                  {modal === "limit-coach" && <>Get more <em className="em-accent">coaching sessions</em></>}
                </h2>
                <p style={{ marginTop: 12, color: "var(--muted)" }}>
                  Packs start at ₹99 for 3 AI credits (each one is a coaching session or a rewrite), with all premium templates and unlimited ATS checks. One-time payment by UPI, no subscription.
                  {modal === "premium" && " Or switch to a free template: they're just as ATS-friendly."}
                  {modal === "limit-ats" && " Your free checks reset tomorrow."}
                </p>
                <div className="modal-foot">
                  <Link href="/pricing" className="btn btn-accent">See packs <Arrow /></Link>
                  {modal === "premium" && <button className="btn btn-ghost" onClick={() => { setTpl("modern"); setModal(null); }}>Use a free template</button>}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---- form helpers (module level so inputs keep focus while typing) ---- */
function Section({ id, title, done, open, setOpen, children }: { id: string; title: string; done?: boolean; open: string; setOpen: (v: string) => void; children: React.ReactNode }) {
  return (
    <section className={`b-sec${open === id ? " open" : ""}`}>
      <button className="b-sec-h" onClick={() => setOpen(open === id ? "" : id)} aria-expanded={open === id}>
        <span className={`b-dot${done ? " done" : ""}`}>{done ? <Check /> : null}</span>
        <span>{title}</span>
        <Plus className="b-chev" />
      </button>
      {open === id && <div className="b-sec-b">{children}</div>}
    </section>
  );
}
function F({ label, value, onChange, placeholder, type = "text", wide }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string; wide?: boolean }) {
  const id = useId();
  return (
    <div className={`field${wide ? " wide" : ""}`}>
      <label htmlFor={id}>{label}</label>
      <input id={id} className="input" type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
function T({ label, value, onChange, placeholder, rows = 4, hint }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; rows?: number; hint?: string }) {
  const id = useId();
  return (
    <div className="field wide">
      <label htmlFor={id}>{label}</label>
      <textarea id={id} className="textarea" rows={rows} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      {hint && <span className="hint">{hint}</span>}
    </div>
  );
}

function Loading({ text }: { text: string }) {
  return <div className="loading"><span className="spinner" /> <span>{text}</span><span className="hint">This usually takes 15–30 seconds.</span></div>;
}

function RwBlock({ title, on, toggle, before, after }: { title: string; on: boolean; toggle: () => void; before: string[]; after: string[] }) {
  return (
    <div className={`rw-b${on ? " on" : ""}`}>
      <label className="rw-h"><input type="checkbox" checked={!!on} onChange={toggle} /> <strong>{title}</strong></label>
      <div className="rw-cols">
        <div><span className="rw-k">Before</span>{before.filter(Boolean).length ? before.map((b, i) => <p key={i}>{b}</p>) : <p className="hint">Empty</p>}</div>
        <div><span className="rw-k">After</span>{after.map((b, i) => <p key={i} dangerouslySetInnerHTML={{ __html: escapeHtml(b).replace(/\[([^\]]+)\]/g, '<mark>[$1]</mark>') }} />)}</div>
      </div>
    </div>
  );
}

async function squarePhoto(file: File, size = 480): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    // Keep the top of the frame: faces sit in the upper part of most portrait photos.
    const sx = (img.naturalWidth - side) / 2;
    const sy = img.naturalHeight > img.naturalWidth ? Math.min((img.naturalHeight - side) * 0.25, img.naturalHeight - side) : 0;
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const ctx = c.getContext("2d");
    if (!ctx) throw new Error("no canvas");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
    return c.toDataURL("image/jpeg", 0.86);
  } finally {
    URL.revokeObjectURL(url);
  }
}

const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);
