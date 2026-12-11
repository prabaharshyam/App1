"use client";
import { useEffect, useRef, useState } from "react";
import ScaledResume from "./ScaledResume";
import { sampleResume } from "@/lib/resume";
import { useInView } from "./useInView";

const SAMPLE = sampleResume();

/** A slim app title bar, so each demo reads as a window of the real product. */
function WinBar({ url, status }: { url: string; status?: React.ReactNode }) {
  return (
    <div className="win-bar">
      <span className="win-dots"><i /><i /><i /></span>
      <span className="win-url">{url}</span>
      <span className="win-status">{status}</span>
    </div>
  );
}

const ROLES = ["Data Analyst", "Software Engineer", "Product Manager", "Digital Marketer", "Chartered Accountant", "UI/UX Designer", "HR Executive"];

/** Types job titles into the field one after another, and the live preview follows. Pauses off screen. */
function useTypedRoles(active: boolean) {
  const [text, setText] = useState(ROLES[0]);
  const st = useRef({ role: 0, len: ROLES[0].length, mode: "hold" as "hold" | "del" | "type" });
  useEffect(() => {
    if (!active) return;
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      const s = st.current;
      const word = ROLES[s.role];
      if (s.mode === "hold") { s.mode = "del"; t = setTimeout(tick, 34); return; }
      if (s.mode === "del") {
        s.len--;
        setText(word.slice(0, s.len));
        if (s.len === 0) { s.role = (s.role + 1) % ROLES.length; s.mode = "type"; t = setTimeout(tick, 320); }
        else t = setTimeout(tick, 34);
        return;
      }
      const next = ROLES[s.role];
      s.len++;
      setText(next.slice(0, s.len));
      if (s.len === next.length) { s.mode = "hold"; t = setTimeout(tick, 1900); }
      else t = setTimeout(tick, 62 + Math.random() * 50);
    };
    t = setTimeout(tick, st.current.mode === "hold" ? 1600 : 120);
    return () => clearTimeout(t);
  }, [active]);
  return text;
}

/** The builder: a job title typing itself in, with the A4 preview updating live. */
export function MiniBuilder() {
  const ref = useRef<HTMLDivElement>(null);
  const { inView, reduce } = useInView(ref, 0.35);
  const title = useTypedRoles(inView && !reduce);
  return (
    <div className="scene reveal" aria-hidden="true" ref={ref}>
      <div className="panel app-win">
        <WinBar url="cvtweak.in/resume-builder" status={<><span className="win-live" /> Saved</>} />
        <div className="mini-builder">
          <div className="mb-form">
            <span className="k">Full name</span>
            <div className="mb-in">Priya Sharma</div>
            <span className="k">Job title</span>
            <div className="mb-in focus"><span className="mb-typed">{title}</span><span className="caret" /></div>
            <span className="k">Experience</span>
            <div className="mb-area">Built a weekly churn dashboard in Power BI used by 4 product teams.</div>
            <div className="mb-area">Automated monthly reporting with SQL and Python, cutting prep from 2 days to 3 hours.</div>
          </div>
          <div className="mb-prev"><div className="mb-paper"><ScaledResume resume={{ ...SAMPLE, title: title || " " }} template="modern" /></div></div>
        </div>
      </div>
    </div>
  );
}

const R = 48, C = 2 * Math.PI * R;

/** An ATS report for an illustrative resume. */
export function MiniAts() {
  const score = 74;
  return (
    <div className="scene flip reveal" aria-hidden="true">
      <div className="panel app-win">
        <WinBar url="cvtweak.in/ats-score-checker" status="Data Analyst JD" />
        <div className="mini-ats">
          <div className="ma-top">
            <div className="ring">
              <svg viewBox="0 0 112 112">
                <circle className="track" cx="56" cy="56" r={R} fill="none" strokeWidth="9" />
                <circle className="meter" cx="56" cy="56" r={R} fill="none" strokeWidth="9" strokeDasharray={C}
                  style={{ ["--c" as string]: C, ["--off" as string]: C * (1 - score / 100) }} />
              </svg>
              <span className="val">{score}<small>out of 100</small></span>
            </div>
            <div>
              <h4>Good, with gaps</h4>
              <p>Readable by ATS software. 3 keywords from this job are missing.</p>
            </div>
          </div>
          <div>
            <div className="ma-k">Missing from your resume</div>
            <div className="chips-row"><span className="chip miss">Tableau</span><span className="chip miss">A/B testing</span><span className="chip miss">ETL</span></div>
          </div>
          <div className="ma-rows">
            <div className="ma-row"><b>Contact details</b><span className="ok">Found</span></div>
            <div className="ma-row"><b>Section headings</b><span className="ok">Standard</span></div>
            <div className="ma-row"><b>Measurable results</b><span className="no">2 of 7 bullets</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* The coach conversation: `wait` is the pause before the typing dots, `type` how long they show (ms). */
const CHAT = [
  { wait: 500, type: 1100 },
  { wait: 900, type: 1300 },
  { wait: 700, type: 800 },
  { wait: 400, type: 1300 },
];
const WHO = ["c", "u", "c", "d"];

/** A Spotlight Coach chat that plays out message by message while on screen, then replays. */
export function MiniCoach() {
  const ref = useRef<HTMLDivElement>(null);
  const { inView, reduce } = useInView(ref, 0.35);
  const [shown, setShown] = useState(CHAT.length); // server render and reduced motion: the full chat
  const [typing, setTyping] = useState(-1);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (reduce) { setShown(CHAT.length); setTyping(-1); setFading(false); return; }
    if (!inView) return;
    let alive = true;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const at = (ms: number, f: () => void) => timers.push(setTimeout(() => alive && f(), ms));
    const play = () => {
      setFading(false); setShown(0); setTyping(-1);
      let t = 0;
      CHAT.forEach((m, i) => {
        t += m.wait; at(t, () => setTyping(i));
        t += m.type; at(t, () => { setTyping(-1); setShown(i + 1); });
      });
      t += 6500; at(t, () => setFading(true));
      t += 600; at(t, play);
    };
    play();
    return () => { alive = false; timers.forEach(clearTimeout); };
  }, [inView, reduce]);

  const cls = (i: number) => `mc-slot ${WHO[i]}${i < shown ? " on" : ""}${typing === i ? " typing" : ""}`;
  return (
    <div className="scene reveal" aria-hidden="true" ref={ref}>
      <div className="panel app-win">
        <WinBar url="cvtweak.in/resume-builder" status="Spotlight Coach" />
        <div className={`mini-coach${fading ? " fading" : ""}`}>
          <div className="mc-k">Spotlight Coach · Data Analyst job</div>
          <div className={cls(0)}>
            <div className="mc-c">Your collections dashboard replaced 6 Excel reports. Did it change how the team worked, or save anyone time?</div>
            <div className="mc-why">Analyst recruiters look for proof your work changed a decision.</div>
            <Dots />
          </div>
          <div className={cls(1)}>
            <div className="mc-u">Team leads saw overdue accounts daily instead of waiting for the Monday report. Recoveries went up maybe 10–15%.</div>
            <Dots />
          </div>
          <div className={cls(2)}>
            <div className="mc-c">That&apos;s a strong result. Here&apos;s your new line:</div>
            <Dots />
          </div>
          <div className={cls(3)}>
            <div className="mc-d">
              <span className="mc-k">New line · Data Analyst, Finserve</span>
              <p>Built a daily Power BI collections dashboard that replaced 6 manual Excel reports, letting team leads act on overdue accounts sooner and lifting recoveries by about 10–15%</p>
              <span className="mc-btn">Add to my resume</span>
            </div>
            <Dots />
          </div>
        </div>
        <div className="mc-compose">
          <span>Type or speak your answer</span>
          <svg className="mc-mic" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" /></svg>
          <span className="mc-send"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" /></svg></span>
        </div>
      </div>
    </div>
  );
}

const Dots = () => <span className="mc-dots"><i /><i /><i /></span>;
