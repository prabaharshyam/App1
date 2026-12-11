"use client";
import { useEffect, useRef, useState } from "react";
import { Arrow, Check, Mic, Spark } from "./Icons";
import type { Resume } from "@/lib/resume";
import { type ItemRefs, applyLine, itemRefs, itemText, loadVault, resumeForCoach, saveStory, targetLabel, vaultForCoach } from "@/lib/coach";
import { coachLeft, recordCoach } from "@/lib/usage";
import { track } from "@/lib/track";
import type { ChatMsg, CoachPlan, CoachQuestion, CoachTurn } from "@/app/api/coach/route";

type Feed =
  | { k: "coach"; text: string; why?: string; prompts?: string[] }
  | { k: "user"; text: string }
  | { k: "note"; text: string };

type Draft = { target: string; existing: string; bullet: string; projectName: string; skills: string[] };

type Props = {
  resume: Resume;
  jd: string;
  setJd: (v: string) => void;
  apply: (fn: (r: Resume) => Resume) => void;
  onLimit: () => void;
  onCheckScore: () => void;
  onClose: () => void;
  setActive: (v: boolean) => void;
};

async function post<T>(body: unknown): Promise<T> {
  const res = await fetch("/api/coach", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
  return data as T;
}

/* Browser speech-to-text (Chrome, Edge, Safari). Indian English handles most Hinglish answers. */
type Rec = { lang: string; interimResults: boolean; continuous: boolean; start(): void; stop(): void; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null; onend: (() => void) | null; onerror: (() => void) | null };
const speechCtor = (): (new () => Rec) | null => {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
};

export default function SpotlightCoach({ resume, jd, setJd, apply, onLimit, onCheckScore, onClose, setActive }: Props) {
  const [phase, setPhase] = useState<"intro" | "planning" | "chat" | "done">("intro");
  const [plan, setPlan] = useState<CoachPlan | null>(null);
  const [refs, setRefs] = useState<ItemRefs>({});
  const [qi, setQi] = useState(0);
  const [feed, setFeed] = useState<Feed[]>([]);
  const [thread, setThread] = useState<ChatMsg[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [added, setAdded] = useState<{ bullet: string; where: string }[]>([]);
  const [vaultUsed, setVaultUsed] = useState<Record<string, boolean>>({});
  const [vaultCount, setVaultCount] = useState(0);
  const [listening, setListening] = useState(false);
  const [canSpeak, setCanSpeak] = useState(false);
  const rec = useRef<Rec | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { setVaultCount(loadVault().length); setCanSpeak(!!speechCtor()); }, []);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, [feed, draft, busy]);
  useEffect(() => () => rec.current?.stop(), []);

  const q: CoachQuestion | undefined = plan?.questions[qi];
  const total = plan?.questions.length ?? 0;
  const say = (...f: Feed[]) => setFeed((x) => [...x, ...f]);

  const ask = (p: CoachPlan, i: number) => {
    setDraft(null); setInput(""); setErr("");
    const next = p.questions[i];
    if (!next) { setPhase("done"); setActive(false); track("coach_finish", { asked: p.questions.length }); return; }
    setQi(i);
    setThread([{ role: "coach", text: next.question }]);
    say({ k: "coach", text: next.question, why: next.why, prompts: next.prompts });
    setTimeout(() => box.current?.focus(), 50);
  };

  const start = async () => {
    if (coachLeft() <= 0) { onLimit(); return; }
    setPhase("planning"); setErr("");
    const r = itemRefs(resume);
    setRefs(r);
    try {
      const p = await post<CoachPlan>({
        action: "plan", resume: resumeForCoach(resume, r), jobDescription: jd, title: resume.title,
        vault: vaultForCoach(loadVault()),
      });
      recordCoach();
      setActive(true);
      track("coach_start", { job: !!jd.trim(), questions: p.questions.length, vault_matches: p.fromVault.length });
      setPlan(p);
      setPhase("chat");
      say({ k: "note", text: jd.trim() ? "Questions picked for this job" : "Questions picked for your target role" });
      ask(p, 0);
    } catch (e) {
      setErr((e as Error).message);
      setPhase("intro");
    }
  };

  const next = () => { if (plan) ask(plan, qi + 1); };

  const send = async (raw?: string) => {
    const text = (raw ?? input).trim();
    if (!text || !q || busy) return;
    rec.current?.stop();
    const msgs: ChatMsg[] = [...thread, { role: "user", text }];
    setThread(msgs); setInput(""); setErr(""); setDraft(null);
    say({ k: "user", text });
    setBusy(true);
    try {
      const t = await post<CoachTurn>({
        action: "turn", question: q, messages: msgs, jobDescription: jd, title: resume.title,
        item: itemText(resume, refs, q.target), skills: resume.skills,
      });
      if (t.reply) say({ k: "coach", text: t.reply });
      if (t.status === "follow_up") {
        setThread([...msgs, { role: "coach", text: t.reply }]);
        setTimeout(() => box.current?.focus(), 50);
      } else if (t.status === "ready") {
        setThread([...msgs, { role: "coach", text: t.reply }]);
        setDraft({ target: q.target, existing: q.existing, bullet: t.bullet, projectName: t.projectName, skills: t.skills });
      } else {
        track("coach_not_applicable", { q: qi + 1 });
        ask(plan!, qi + 1);
      }
    } catch (e) {
      setErr((e as Error).message);
    } finally { setBusy(false); }
  };

  const notDone = () => {
    if (!q || busy) return;
    say({ k: "user", text: "I haven't done this." }, { k: "coach", text: "No problem. We'll keep your resume to what you've really done. Next one." });
    track("coach_not_done", { q: qi + 1 });
    ask(plan!, qi + 1);
  };
  const skip = () => {
    if (!q || busy) return;
    say({ k: "note", text: "Skipped" });
    track("coach_skip", { q: qi + 1 });
    ask(plan!, qi + 1);
  };

  const accept = () => {
    if (!draft || !q || !draft.bullet.trim()) return;
    const where = targetLabel(resume, refs, draft.target);
    apply((r) => applyLine(r, refs, draft));
    saveStory({ question: q.question, answer: thread.filter((m) => m.role === "user").map((m) => m.text).join(" / "), bullet: draft.bullet.trim() });
    setAdded((a) => [...a, { bullet: draft.bullet.trim(), where: draft.target === "P+" ? draft.projectName || where : where }]);
    say({ k: "note", text: `Added to ${draft.target === "P+" ? `a new project: ${draft.projectName || "Project"}` : where}${draft.skills.length ? ` · skills: ${draft.skills.join(", ")}` : ""}` });
    track("coach_line_added", { q: qi + 1, replaced: !!draft.existing, skills: draft.skills.length });
    ask(plan!, qi + 1);
  };
  const refine = () => {
    if (!draft) return;
    const ask2 = "Sure. What should I change, or what did I miss?";
    setDraft(null);
    setThread((t) => [...t, { role: "coach", text: ask2 }]);
    say({ k: "coach", text: ask2 });
    setTimeout(() => box.current?.focus(), 50);
  };

  const addFromVault = (storyId: string, target: string, bullet: string) => {
    apply((r) => applyLine(r, refs, { target, bullet }));
    setVaultUsed((v) => ({ ...v, [storyId]: true }));
    setAdded((a) => [...a, { bullet, where: targetLabel(resume, refs, target) }]);
    track("coach_vault_added", {});
  };

  const mic = () => {
    if (listening) { rec.current?.stop(); return; }
    const Ctor = speechCtor();
    if (!Ctor) return;
    const r = new Ctor();
    r.lang = "en-IN"; r.interimResults = true; r.continuous = false;
    const base = input ? input.replace(/\s*$/, " ") : "";
    r.onresult = (e) => {
      let said = "";
      for (let i = 0; i < e.results.length; i++) said += e.results[i][0].transcript;
      setInput(base + said);
    };
    r.onend = () => { setListening(false); box.current?.focus(); };
    r.onerror = () => setListening(false);
    rec.current = r;
    setListening(true);
    r.start();
    track("coach_voice", {});
  };

  /* ---------- views ---------- */

  if (phase === "intro" || phase === "planning") {
    return (
      <div className="coach">
        <p className="tag">Spotlight Coach</p>
        <h2 className="modal-t">Let&apos;s bring out <em className="em-accent">your best work</em></h2>
        <p className="coach-lead">
          Most people undersell what they&apos;ve done. I&apos;ll ask a few questions about your experience, picked for the job you want.
          Answer in your own words, even rough notes. I&apos;ll turn your answers into lines recruiters notice.
        </p>
        <ul className="coach-points">
          <li><Check /> About 5 minutes, one question at a time</li>
          <li><Check /> Nothing changes on your resume until you approve it</li>
          <li><Check /> Your stories are saved in this browser for your next application{vaultCount > 0 ? ` (${vaultCount} saved)` : ""}</li>
        </ul>
        {!jd.trim() && (
          <div className="field wide coach-jd">
            <label>Job description <span className="pill">optional, but much sharper questions</span></label>
            <textarea className="textarea" rows={3} value={jd} onChange={(e) => setJd(e.target.value)} placeholder="Paste the job you're applying for." disabled={phase === "planning"} />
          </div>
        )}
        {err && <p className="notice err" style={{ marginTop: 16 }}>{err}</p>}
        {phase === "planning" ? (
          <div className="loading"><span className="spinner" /> <span>Reading your resume like a recruiter for this role…</span><span className="hint">This usually takes 15–30 seconds.</span></div>
        ) : (
          <div className="modal-foot">
            <button className="btn btn-accent" onClick={start}><Spark /> Start coaching</button>
            <button className="btn btn-ghost" onClick={onClose}>Not now</button>
          </div>
        )}
      </div>
    );
  }

  if (phase === "done") {
    return (
      <div className="coach">
        <p className="tag">Spotlight Coach</p>
        <h2 className="modal-t">{added.length ? <>You added <em className="em-accent">{added.length} stronger {added.length === 1 ? "line" : "lines"}</em></> : <>All done for this job</>}</h2>
        {added.length ? (
          <ul className="coach-added">
            {added.map((a, i) => <li key={i}><span className="rw-k">{a.where}</span>{a.bullet}</li>)}
          </ul>
        ) : (
          <p className="coach-lead">Nothing was added this time, and that&apos;s fine. Your resume only says what you&apos;ve really done. Try again with a different job description, or come back when you think of a story.</p>
        )}
        {added.length > 0 && <p className="hint" style={{ marginTop: 12 }}>Saved to your Career Vault in this browser, so next time I can suggest {added.length === 1 ? "it" : "them"} for other jobs.</p>}
        <div className="modal-foot">
          {added.length > 0 && <button className="btn btn-accent" onClick={onCheckScore}>Check my new match score <Arrow /></button>}
          <button className="btn btn-ghost" onClick={onClose}>Back to my resume</button>
        </div>
      </div>
    );
  }

  const vaultSugs = (plan?.fromVault || []).filter((v) => !vaultUsed[v.storyId]);
  return (
    <div className="coach">
      <div className="coach-top">
        <p className="tag">Spotlight Coach</p>
        <span className="coach-prog" aria-label={`Question ${qi + 1} of ${total}`}>
          <span className="coach-prog-t"><span style={{ width: `${(qi / Math.max(total, 1)) * 100}%` }} /></span>
          <span className="mono">{Math.min(qi + 1, total)} / {total}</span>
        </span>
        {added.length > 0 && <span className="pill green"><Check /> {added.length} added</span>}
      </div>

      {!!plan?.lookingFor.length && (
        <div className="coach-look">
          <span className="rw-k">Recruiters for this role look for</span>
          <div className="coach-chips">{plan.lookingFor.map((l, i) => <span key={i} className="kw">{l}</span>)}</div>
        </div>
      )}

      {vaultSugs.length > 0 && (
        <div className="coach-vault">
          <span className="rw-k">From your Career Vault · fits this job</span>
          {vaultSugs.map((v) => (
            <div key={v.storyId} className="coach-vrow">
              <p>{v.bullet}</p>
              <button className="btn btn-xs btn-ghost" onClick={() => addFromVault(v.storyId, v.target, v.bullet)}>Add to {targetLabel(resume, refs, v.target)}</button>
            </div>
          ))}
        </div>
      )}

      <div className="coach-feed" aria-live="polite">
        {feed.map((f, i) =>
          f.k === "user" ? <div key={i} className="ub">{f.text}</div>
          : f.k === "note" ? <div key={i} className="cnote">{f.text}</div>
          : (
            <div key={i} className="cb">
              <p>{f.text}</p>
              {f.why && <p className="cb-why"><Spark /> {f.why}</p>}
              {!!f.prompts?.length && <div className="cb-prompts"><span>Think about:</span>{f.prompts.map((p, j) => <em key={j}>{p}</em>)}</div>}
            </div>
          ))}
        {busy && <div className="cb cb-typing" aria-label="Coach is thinking"><span /><span /><span /></div>}
        {draft && (
          <div className="cdraft">
            <span className="rw-k">Your new line · {draft.target === "P+" ? `new project: ${draft.projectName || "Project"}` : targetLabel(resume, refs, draft.target)}</span>
            {draft.existing && <p className="cdraft-old">Replaces: {draft.existing}</p>}
            <textarea className="textarea" rows={2} value={draft.bullet} onChange={(e) => setDraft({ ...draft, bullet: e.target.value })} aria-label="Your new line, edit if needed" />
            {draft.skills.length > 0 && <p className="hint">Also adds to skills: {draft.skills.join(", ")}</p>}
            <div className="cdraft-act">
              <button className="btn btn-sm btn-accent" onClick={accept}><Check /> Add to my resume</button>
              <button className="btn btn-sm btn-ghost" onClick={refine}>Not quite</button>
              <button className="btn btn-sm btn-ghost" onClick={next}>Skip</button>
            </div>
          </div>
        )}
        <div ref={end} />
      </div>

      {err && <p className="notice err">{err}</p>}

      {!draft && q && (
        <div className="coach-compose">
          {thread.length === 1 && q.quickPicks.length > 0 && (
            <div className="coach-chips">
              {q.quickPicks.map((p, i) => <button key={i} className="qp" onClick={() => setInput((v) => (v ? v.replace(/\s*$/, " ") : "") + p)} disabled={busy}>{p}</button>)}
            </div>
          )}
          <div className="coach-inrow">
            <textarea
              ref={box} className="textarea" rows={2} value={input} disabled={busy}
              placeholder={listening ? "Listening… speak your answer" : "Type your answer. Rough notes are fine."}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
            />
            {canSpeak && <button className={`icon-btn coach-mic${listening ? " on" : ""}`} onClick={mic} aria-label={listening ? "Stop listening" : "Answer by voice"} title="Answer by voice" disabled={busy}><Mic /></button>}
            <button className="btn btn-accent coach-send" onClick={() => send()} disabled={busy || !input.trim()} aria-label="Send">Send <Arrow /></button>
          </div>
          <div className="coach-alt">
            <button className="linkish" onClick={notDone} disabled={busy}>I haven&apos;t done this</button>
            <button className="linkish" onClick={skip} disabled={busy}>Skip question</button>
            <button className="linkish" onClick={() => { setPhase("done"); setActive(false); }} disabled={busy}>Finish</button>
          </div>
        </div>
      )}
    </div>
  );
}
