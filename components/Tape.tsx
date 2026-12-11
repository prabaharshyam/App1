import type { CSSProperties, ReactNode } from "react";

/**
 * A tailor's measuring tape, 0 to 100, used as the score instrument across the site.
 * Ticks are drawn in CSS so the tape stays crisp at any length; `value` places the chalk mark.
 */
export default function Tape({ dir = "h", value, children, className = "" }: { dir?: "h" | "v"; value?: number; children?: ReactNode; className?: string }) {
  return (
    <div className={`tape tape-${dir} ${className}`} style={value == null ? undefined : ({ "--s": value } as CSSProperties)} aria-hidden="true">
      <div className="tape-body">
        <span className="tape-ticks" />
        {Array.from({ length: 11 }, (_, i) => <span key={i} className="tape-n" style={{ "--i": i } as CSSProperties}>{i * 10}</span>)}
      </div>
      {value != null && <span className="tape-mark">{children}</span>}
    </div>
  );
}
