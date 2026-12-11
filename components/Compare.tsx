import { Arrow, Check, Cross } from "./Icons";

/** Before and after, side by side: the draft sits back, the rewrite comes forward. */
export default function Compare() {
  return (
    <>
      <div className="cmp2">
        <div className="cmp-card before reveal">
          <div className="cmp-role">Your draft</div>
          <div className="cmp-score">48<small> / 100 ATS for a Data Analyst job</small></div>
          <div className="cmp-list">
            <div className="cmp-item"><Cross /> <span>&ldquo;Responsible for working with data and making reports.&rdquo;</span></div>
            <div className="cmp-item"><Cross /> <span>Summary says &ldquo;hardworking team player&rdquo;, none of the job&apos;s keywords.</span></div>
            <div className="cmp-item"><Cross /> <span>Two-column design that screening software reads out of order.</span></div>
          </div>
        </div>
        <span className="cmp-arrow" aria-hidden="true"><Arrow /></span>
        <div className="cmp-card after reveal" data-d="2">
          <div className="cmp-role">After CV Tweak</div>
          <div className="cmp-score">91<small> / 100 ATS for the same job</small></div>
          <div className="cmp-list">
            <div className="cmp-item"><Check /> <span>Built <em>Power BI</em> dashboards with <em>SQL</em>, replacing 6 manual Excel reports.</span></div>
            <div className="cmp-item"><Check /> <span>Summary mirrors the role: <em>A/B testing</em>, <em>stakeholder</em> reporting.</span></div>
            <div className="cmp-item"><Check /> <span>Clean single-column template every ATS can parse.</span></div>
          </div>
        </div>
      </div>
      <p className="cmp-hint">Illustrative example. Nothing is invented: the AI only reframes what&apos;s already true.</p>
    </>
  );
}
