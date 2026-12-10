import type { AtsResult } from "@/app/api/ats-score/route";

const C = 2 * Math.PI * 52;

export function scoreBand(s: number) {
  if (s >= 80) return { label: "Strong", color: "var(--accent)" };
  if (s >= 60) return { label: "Good, can be better", color: "var(--gold)" };
  return { label: "Needs work", color: "var(--warn)" };
}

export default function AtsReport({ r }: { r: AtsResult }) {
  const band = scoreBand(r.score);
  return (
    <div className="ats-report">
      <div className="ats-top">
        <div className="ats-ring" style={{ ["--c" as string]: band.color }}>
          <svg width="128" height="128" viewBox="0 0 128 128" aria-hidden="true">
            <circle cx="64" cy="64" r="52" fill="none" stroke="var(--paper-3)" strokeWidth="11" />
            <circle cx="64" cy="64" r="52" fill="none" stroke="var(--c)" strokeWidth="11" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - r.score / 100)} transform="rotate(-90 64 64)" />
          </svg>
          <div className="ats-num"><strong>{r.score}</strong><span>/100</span></div>
        </div>
        <div>
          <p className="ats-band" style={{ color: band.color }}>{band.label}</p>
          <p className="ats-verdict">{r.verdict}</p>
          {r.roleDetected && <p className="hint" style={{ marginTop: 8 }}>Scored for: <strong>{r.roleDetected}</strong></p>}
        </div>
      </div>

      <div className="ats-kw">
        <div>
          <h4>Keywords you have</h4>
          <div className="kw-row">{r.matchedKeywords.length ? r.matchedKeywords.map((k) => <span key={k} className="kw ok">{k}</span>) : <span className="hint">None found yet.</span>}</div>
        </div>
        <div>
          <h4>Keywords you&apos;re missing</h4>
          <div className="kw-row">{r.missingKeywords.length ? r.missingKeywords.map((k) => <span key={k} className="kw miss">{k}</span>) : <span className="hint">Nothing important missing.</span>}</div>
          {r.missingKeywords.length > 0 && <p className="hint" style={{ marginTop: 8 }}>Add only the ones that are genuinely true for you.</p>}
        </div>
      </div>

      <h4 className="ats-h">Top fixes</h4>
      <ol className="ats-issues">
        {r.issues.map((i, n) => (
          <li key={n}>
            <span className={`sev sev-${i.severity}`}>{i.severity}</span>
            <div><p className="prob">{i.problem}</p><p className="fix">{i.fix}</p></div>
          </li>
        ))}
      </ol>

      {r.strengths.length > 0 && (
        <>
          <h4 className="ats-h">What&apos;s working</h4>
          <ul className="ats-strengths">{r.strengths.map((s, n) => <li key={n}>{s}</li>)}</ul>
        </>
      )}
    </div>
  );
}
