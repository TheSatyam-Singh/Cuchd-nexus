"use client";
import { useState } from "react";

/**
 * Result Type selector mirroring result.aspx. Only the Final result is
 * fetched (live from the portal in local real mode, empty until signed in);
 * choosing another type says so instead of pretending it loaded.
 */
export function ResultControls({ live = false, types = ["Final", "Session"] }: { live?: boolean; types?: string[] }) {
  const options = types.length ? types : ["Final", "Session"];
  const [type, setType] = useState(options.find(t => /^final$/i.test(t)) || options[0]);
  const [shown, setShown] = useState(type);
  const isFinal = /^final$/i.test(shown);
  return (
    <div className="card mb row wrap" style={{ alignItems: "flex-end" }}>
      <div className="field" style={{ margin: 0, minWidth: 200 }}>
        <label htmlFor="result-type">Result Type</label>
        <select id="result-type" value={type} onChange={e => setType(e.target.value)}>
          {options.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>
      <button type="button" className="btn primary" onClick={() => setShown(type)}>Show</button>
      <button type="button" className="btn" onClick={() => window.print()}>Print</button>
      <span className="muted small" role="status">
        {isFinal
          ? `Showing Final result (${live ? "live from students.cuchd.in" : "not loaded — sign in"})`
          : `${shown} result is not fetched here yet — showing the Final result below. Open it on students.cuchd.in.`}
      </span>
    </div>
  );
}
