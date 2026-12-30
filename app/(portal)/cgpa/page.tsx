"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { PageHead } from "@/components/chrome";
import { OfflineBanner, fetchCached } from "@/components/offline";
import { GRADES, sgpa, requiredSgpa, round2 } from "@/lib/predictor";
import { loadManual } from "@/lib/manual";

type Row = { subject: string; credits: number; grade: string };
const blank = (): Row => ({ subject: "", credits: 4, grade: "A" });

function TrendChart({ points }: { points: { semester: number; sgpa: number }[] }) {
  if (points.length < 2) return <p className="muted" style={{ margin: 0 }}>Add results from at least two semesters to see your trend.</p>;
  const w = 640, h = 220, pad = 36;
  const xs = points.map((_, i) => pad + (i * (w - pad * 2)) / (points.length - 1));
  const ys = points.map(p => h - pad - ((p.sgpa - 5) / 5) * (h - pad * 2));
  const line = points.map((_, i) => `${xs[i]},${ys[i]}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="chart" role="img" aria-label={`SGPA trend: ${points.map(p => `semester ${p.semester} ${p.sgpa}`).join(", ")}`}>
      {[6, 7, 8, 9, 10].map(g => {
        const y = h - pad - ((g - 5) / 5) * (h - pad * 2);
        return <g key={g}><line x1={pad} x2={w - pad} y1={y} y2={y} className="chart-grid" /><text x={8} y={y + 4} className="chart-text">{g}</text></g>;
      })}
      <polyline points={line} className="chart-line" fill="none" />
      {points.map((p, i) => (
        <g key={p.semester}>
          <circle cx={xs[i]} cy={ys[i]} r={5} className="chart-dot" />
          <text x={xs[i]} y={ys[i] - 12} textAnchor="middle" className="chart-text strong">{p.sgpa}</text>
          <text x={xs[i]} y={h - 12} textAnchor="middle" className="chart-text">Sem {p.semester}</text>
        </g>
      ))}
    </svg>
  );
}

export default function CgpaPage() {
  const [results, setResults] = useState<any>(null);
  const [stale, setStale] = useState(false);
  const [at, setAt] = useState<number | null>(null);
  const [rows, setRows] = useState<Row[]>([blank(), blank(), blank()]);
  const [targetCgpa, setTargetCgpa] = useState(9);
  const [nextCredits, setNextCredits] = useState(24);
  const [manualNote, setManualNote] = useState("");

  useEffect(() => {
    fetchCached<any>("results", "/api/results")
      .then(({ data, stale, at }) => { setResults(data); setStale(stale); setAt(at); })
      .catch(() => {});
    const manual = loadManual();
    if (manual.grades.length) setManualNote(`${manual.grades.length} manual grade(s) saved on this device — load them into the calculator below.`);
  }, []);

  const semesters = useMemo(() =>
    [...(results?.semesters || [])].sort((a, b) => a.semester - b.semester), [results]);
  const creditsDone = semesters.reduce((a, s) => a + (s.credits || 0), 0);
  const currentCgpa = results?.cgpa || 0;
  const calc = sgpa(rows.filter(r => r.subject.trim() || r.credits));
  const needed = requiredSgpa(currentCgpa, creditsDone, targetCgpa, nextCredits);
  const projected = creditsDone + nextCredits
    ? round2((currentCgpa * creditsDone + calc.sgpa * nextCredits) / (creditsDone + nextCredits)) : 0;

  function loadManualGrades() {
    const manual = loadManual();
    if (manual.grades.length) setRows(manual.grades.map(g => ({ subject: g.subject, credits: g.credits, grade: g.grade })));
  }

  return (<>
    <PageHead title="Grades & CGPA" sub="Semester trend, SGPA/CGPA calculator and a target planner." />
    <OfflineBanner stale={stale} at={at} />
    <div className="grid c4 mb">
      <div className="card"><div className="stat-label">Current CGPA</div><div className="stat-value">{currentCgpa || "—"}</div><div className="muted small">{results?.source === "real" ? "live portal data" : "not loaded — sign in, or use the calculator below"}</div></div>
      <div className="card"><div className="stat-label">Semesters</div><div className="stat-value">{semesters.length}</div><div className="muted small">{creditsDone} credits completed</div></div>
      <div className="card"><div className="stat-label">Best SGPA</div><div className="stat-value">{semesters.length ? Math.max(...semesters.map(s => s.sgpa)) : "—"}</div><div className="muted small">across recorded semesters</div></div>
      <div className="card"><div className="stat-label">Latest SGPA</div><div className="stat-value">{semesters.length ? semesters[semesters.length - 1].sgpa : "—"}</div><div className="muted small">{semesters.length ? `Semester ${semesters[semesters.length - 1].semester}` : ""}</div></div>
    </div>

    <div className="card mb">
      <h2>SGPA trend</h2>
      <TrendChart points={semesters.filter(s => s.sgpa > 0).map(s => ({ semester: s.semester, sgpa: s.sgpa }))} />
      {semesters.length > 0 && (
        <div className="table-wrap" style={{ marginTop: 12 }}>
          <table><thead><tr><th>Semester</th><th>SGPA</th><th>Credits</th><th>Subjects</th></tr></thead>
            <tbody>{semesters.map(s => <tr key={s.semester}><td>Semester {s.semester}</td><td><strong>{s.sgpa || "—"}</strong></td><td>{s.credits}</td><td className="muted">{(s.subjects || []).length}</td></tr>)}</tbody>
          </table>
        </div>
      )}
      <p className="muted small" style={{ marginBottom: 0 }}>Full result history: <Link href="/results" style={{ textDecoration: "underline" }}>Results</Link>.</p>
    </div>

    <div className="grid c2">
      <div className="card">
        <h2>SGPA calculator</h2>
        {manualNote && <p className="muted small">{manualNote} <button type="button" className="btn" onClick={loadManualGrades}>Load manual grades</button></p>}
        {rows.map((r, i) => (
          <div className="row wrap" key={i} style={{ marginBottom: 10 }}>
            <input aria-label="Subject" placeholder="Subject" value={r.subject} style={{ flex: 2, minWidth: 130 }}
              className="inline-input" onChange={e => setRows(rows.map((x, j) => j === i ? { ...x, subject: e.target.value } : x))} />
            <input aria-label="Credits" type="number" min={0} max={10} value={r.credits} style={{ width: 76 }}
              className="inline-input" onChange={e => setRows(rows.map((x, j) => j === i ? { ...x, credits: Number(e.target.value) } : x))} />
            <select aria-label="Grade" value={r.grade} className="inline-input" style={{ width: 84 }}
              onChange={e => setRows(rows.map((x, j) => j === i ? { ...x, grade: e.target.value } : x))}>
              {GRADES.map(g => <option key={g}>{g}</option>)}
            </select>
            <button type="button" className="btn" aria-label="Remove subject" onClick={() => setRows(rows.filter((_, j) => j !== i))}>×</button>
          </div>
        ))}
        <div className="row wrap">
          <button type="button" className="btn" onClick={() => setRows([...rows, blank()])}>+ Add subject</button>
          <span className="badge blue">SGPA {calc.sgpa} · {calc.credits} credits</span>
        </div>
        <p className="muted small" style={{ marginBottom: 0 }}>Grade points: O/A+ = 10, A = 9, B+ = 8, B = 7, C+ = 6, C = 5, D = 4, F = 0.</p>
      </div>

      <div className="card">
        <h2>Target CGPA planner</h2>
        <div className="field">
          <label htmlFor="targetCgpa">Target CGPA: <strong>{targetCgpa.toFixed(2)}</strong></label>
          <input id="targetCgpa" type="range" min={6} max={10} step={0.05} value={targetCgpa} className="range"
            onChange={e => setTargetCgpa(Number(e.target.value))} />
        </div>
        <div className="field">
          <label htmlFor="nextCredits">Credits next semester</label>
          <input id="nextCredits" type="number" min={1} max={40} value={nextCredits}
            onChange={e => setNextCredits(Number(e.target.value))} />
        </div>
        {currentCgpa > 0 && needed !== null ? <>
          <div className="stat-label">Required SGPA next semester</div>
          <div className="stat-value">{needed}</div>
          <p className="muted" style={{ margin: 0 }}>
            {needed <= 0 ? "Target already secured even with a zero next semester."
              : needed > 10 ? "Not reachable in one semester — spread it over more semesters or lower the target."
              : needed > 9.5 ? "Very ambitious — needs near-perfect grades."
              : "Achievable with consistent grades."}
          </p>
          <p className="muted small">With the calculator SGPA above ({calc.sgpa}), your CGPA would become <strong>{projected}</strong>.</p>
        </> : <p className="muted" style={{ margin: 0 }}>Planner needs your current CGPA from Results.</p>}
      </div>
    </div>
  </>);
}
