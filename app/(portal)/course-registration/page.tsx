"use client";
import { useState } from "react";
import { PageHead } from "@/components/chrome";
const COURSES = [
  ["CST-351", "Compiler Design", 4], ["CST-352", "Cloud Computing", 4], ["CST-353", "Information Security", 3],
  ["CST-354", "Data Mining", 3], ["CST-355", "Mobile Application Development", 4], ["HST-351", "Entrepreneurship", 2],
] as const;
export default function CourseRegistrationPage() {
  const [picked, setPicked] = useState<string[]>(["CST-351", "CST-352"]);
  const [msg, setMsg] = useState<string | null>(null);
  const credits = COURSES.filter(c => picked.includes(c[0])).reduce((a, c) => a + c[2], 0);
  async function submit() {
    const r = await fetch("/api/portal/course-registration", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ courses: picked, credits }) });
    const d = await r.json().catch(() => ({}));
    setMsg(r.ok ? `Saved local draft for ${picked.length} courses, ${credits} credits. Reference: ${d.reference}` : (d.error || "Failed"));
  }
  return (<>
    <PageHead title="Course Registration" sub="Select courses for the upcoming semester." />
    <div style={{ maxWidth: 720 }}>
      {msg && <div className="success" role="status">{msg}</div>}
      {COURSES.map(([code, name, cr]) => (
        <label className="check-row" key={code}>
          <input type="checkbox" checked={picked.includes(code)} onChange={e => setPicked(p => e.target.checked ? [...p, code] : p.filter(x => x !== code))} />
          <span style={{ flex: 1 }}><strong>{code}</strong> · {name}</span><span className="badge">{cr} credits</span>
        </label>
      ))}
      <div className="row spread wrap" style={{ marginTop: 16 }}>
        <span className="muted">{picked.length} courses · {credits} credits selected</span>
        <button className="btn primary" onClick={submit} disabled={picked.length === 0}>Register Courses</button>
      </div>
      <p className="muted small" style={{ marginTop: 12 }}>Local draft only — nothing is sent to the real portal.</p>
    </div>
  </>);
}
