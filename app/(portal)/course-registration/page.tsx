"use client";
import { Label } from "@/components/ui/label";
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
      {msg && <div className="mb-4 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-400" role="status">{msg}</div>}
      {COURSES.map(([code, name, cr]) => (
        <Label className="flex items-center gap-2 text-sm" key={code}>
          <input type="checkbox" checked={picked.includes(code)} onChange={e => setPicked(p => e.target.checked ? [...p, code] : p.filter(x => x !== code))} />
          <span style={{ flex: 1 }}><strong>{code}</strong> · {name}</span><span className="inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold bg-secondary text-secondary-foreground">{cr} credits</span>
        </Label>
      ))}
      <div className="flex items-center gap-3 justify-between flex-wrap" style={{ marginTop: 16 }}>
        <span className="text-muted-foreground">{picked.length} courses · {credits} credits selected</span>
        <button className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 h-9 px-4 py-2 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground !bg-primary !text-primary-foreground shadow hover:!bg-primary/90 border-transparent" onClick={submit} disabled={picked.length === 0}>Register Courses</button>
      </div>
      <p className="text-muted-foreground text-sm" style={{ marginTop: 12 }}>Local draft only — nothing is sent to the real portal.</p>
    </div>
  </>);
}
