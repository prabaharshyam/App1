import type { RecruiterRead } from "@/app/api/recruiter-read/route";
import { scoreBand } from "./AtsReport";

const C = 2 * Math.PI * 52;
const DECISION: Record<RecruiterRead["decision"], string> = {
  shortlist: "Likely shortlist",
  maybe: "Maybe: could go either way",
  pass: "Likely skipped",
};

export default function RecruiterReport({ r }: { r: RecruiterRead }) {
  const band = scoreBand(r.score);
  return (
    <div className="ats-report rr-report">
      <div className="ats-top">
        <div className="ats-ring" style={{ ["--c" as string]: band.color }}>
          <svg width="128" height="128" viewBox="0 0 128 128" aria-hidden="true">
            <circle cx="64" cy="64" r="52" fill="none" stroke="var(--paper-3)" strokeWidth="11" />
            <circle cx="64" cy="64" r="52" fill="none" stroke="var(--c)" strokeWidth="11" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - r.score / 100)} transform="rotate(-90 64 64)" />
          </svg>
          <div className="ats-num"><strong>{r.score}</strong><span>/100</span></div>
        </div>
        <div>
          <p className="ats-band" style={{ color: band.color }}>{DECISION[r.decision]}</p>
          <blockquote className="rr-quote">&ldquo;{r.firstImpression}&rdquo;</blockquote>
          <p className="hint" style={{ marginTop: 8 }}>What a recruiter thinks after a 6-second skim</p>
        </div>
      </div>

      <div>
        <h4 className="ats-h">What they notice first</h4>
        <ol className="rr-scan">{r.noticed.map((n, i) => <li key={i}><span className="mono">{i + 1}</span>{n}</li>)}</ol>
      </div>

      {r.buried.length > 0 && (
        <div>
          <h4 className="ats-h">Strong points they&apos;ll miss</h4>
          <ul className="rr-list">
            {r.buried.map((b, i) => <li key={i} className="rr-buried"><p className="prob">{b.item}</p><p className="fix">{b.fix}</p></li>)}
          </ul>
        </div>
      )}

      {r.doubts.length > 0 && (
        <div>
          <h4 className="ats-h">What makes them hesitate</h4>
          <ul className="rr-list">
            {r.doubts.map((d, i) => <li key={i} className="rr-doubt"><p className="prob">{d.issue}</p><p className="fix">{d.fix}</p></li>)}
          </ul>
        </div>
      )}

      <div className="rr-top">
        <h4 className="ats-h">Your single best fix</h4>
        <p>{r.topFix}</p>
      </div>
    </div>
  );
}
