import ScaledResume from "./ScaledResume";
import { sampleResume } from "@/lib/resume";

const SAMPLE = sampleResume();

/** A still of the builder: form on the left, live A4 preview on the right. */
export function MiniBuilder() {
  return (
    <div className="scene reveal" aria-hidden="true">
      <div className="panel mini-builder">
        <div className="mb-form">
          <span className="k">Full name</span>
          <div className="mb-in">Priya Sharma</div>
          <span className="k">Job title</span>
          <div className="mb-in focus">Data Analyst<span className="caret" /></div>
          <span className="k">Experience</span>
          <div className="mb-area">Built a weekly churn dashboard in Power BI used by 4 product teams.</div>
          <div className="mb-area">Automated monthly reporting with SQL and Python, cutting prep from 2 days to 3 hours.</div>
        </div>
        <div className="mb-prev"><div className="mb-paper"><ScaledResume resume={SAMPLE} template="modern" /></div></div>
      </div>
    </div>
  );
}

const R = 48, C = 2 * Math.PI * R;

/** A still of an ATS report for an illustrative resume. */
export function MiniAts() {
  const score = 74;
  return (
    <div className="scene flip reveal" aria-hidden="true">
      <div className="panel mini-ats">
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
  );
}
