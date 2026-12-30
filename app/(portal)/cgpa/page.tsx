"use client";
import { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell } from "@/components/ui/table";
import { Label } from "@/components/ui/label";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { PageHead } from "@/components/chrome";
import { OfflineBanner, fetchCached } from "@/components/offline";
import { GRADES, sgpa, requiredSgpa, round2 } from "@/lib/predictor";
import { loadManual } from "@/lib/manual";

type Row = { subject: string; credits: number; grade: string };
const blank = (): Row => ({ subject: "", credits: 4, grade: "A" });

function TrendChart({ points }: { points: { semester: number; sgpa: number }[] }) {
  if (points.length < 2) return <p className="text-muted-foreground" style={{ margin: 0 }}>Add results from at least two semesters to see your trend.</p>;
  const w = 640, h = 220, pad = 36;
  const xs = points.map((_, i) => pad + (i * (w - pad * 2)) / (points.length - 1));
  const ys = points.map(p => h - pad - ((p.sgpa - 5) / 5) * (h - pad * 2));
  const line = points.map((_, i) => `${xs[i]},${ys[i]}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label={`SGPA trend: ${points.map(p => `semester ${p.semester} ${p.sgpa}`).join(", ")}`}>
      {[6, 7, 8, 9, 10].map(g => {
        const y = h - pad - ((g - 5) / 5) * (h - pad * 2);
        return <g key={g}><line x1={pad} x2={w - pad} y1={y} y2={y} className="stroke-border" /><text x={8} y={y + 4} className="fill-muted-foreground text-[11px]">{g}</text></g>;
      })}
      <polyline points={line} className="stroke-foreground" fill="none" />
      {points.map((p, i) => (
        <g key={p.semester}>
          <circle cx={xs[i]} cy={ys[i]} r={5} className="fill-foreground" />
          <text x={xs[i]} y={ys[i] - 12} textAnchor="middle" className="fill-muted-foreground text-[11px] font-semibold">{p.sgpa}</text>
          <text x={xs[i]} y={h - 12} textAnchor="middle" className="fill-muted-foreground text-[11px]">Sem {p.semester}</text>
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
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 mb-4">
      <div className="rounded-xl border bg-card text-card-foreground shadow p-6"><div className="text-sm font-medium text-muted-foreground">Current CGPA</div><div className="mt-1 text-2xl font-bold tracking-tight tabular-nums">{currentCgpa || "—"}</div><div className="text-muted-foreground text-sm">{results?.source === "real" ? "live portal data" : "not loaded — sign in, or use the calculator below"}</div></div>
      <div className="rounded-xl border bg-card text-card-foreground shadow p-6"><div className="text-sm font-medium text-muted-foreground">Semesters</div><div className="mt-1 text-2xl font-bold tracking-tight tabular-nums">{semesters.length}</div><div className="text-muted-foreground text-sm">{creditsDone} credits completed</div></div>
      <div className="rounded-xl border bg-card text-card-foreground shadow p-6"><div className="text-sm font-medium text-muted-foreground">Best SGPA</div><div className="mt-1 text-2xl font-bold tracking-tight tabular-nums">{semesters.length ? Math.max(...semesters.map(s => s.sgpa)) : "—"}</div><div className="text-muted-foreground text-sm">across recorded semesters</div></div>
      <div className="rounded-xl border bg-card text-card-foreground shadow p-6"><div className="text-sm font-medium text-muted-foreground">Latest SGPA</div><div className="mt-1 text-2xl font-bold tracking-tight tabular-nums">{semesters.length ? semesters[semesters.length - 1].sgpa : "—"}</div><div className="text-muted-foreground text-sm">{semesters.length ? `Semester ${semesters[semesters.length - 1].semester}` : ""}</div></div>
    </div>

    <div className="rounded-xl border bg-card text-card-foreground shadow p-6 mb-4">
      <h2 className="text-lg font-semibold tracking-tight">SGPA trend</h2>
      <TrendChart points={semesters.filter(s => s.sgpa > 0).map(s => ({ semester: s.semester, sgpa: s.sgpa }))} />
      {semesters.length > 0 && (
        <div className="relative w-full overflow-x-auto" style={{ marginTop: 12 }}>
          <Table><TableHeader><TableRow><TableHead>Semester</TableHead><TableHead>SGPA</TableHead><TableHead>Credits</TableHead><TableHead>Subjects</TableHead></TableRow></TableHeader>
            <TableBody>{semesters.map(s => <TableRow key={s.semester}><TableCell>Semester {s.semester}</TableCell><TableCell><strong>{s.sgpa || "—"}</strong></TableCell><TableCell>{s.credits}</TableCell><TableCell className="text-muted-foreground">{(s.subjects || []).length}</TableCell></TableRow>)}</TableBody>
          </Table>
        </div>
      )}
      <p className="text-muted-foreground text-sm" style={{ marginBottom: 0 }}>Full result history: <Link href="/results" style={{ textDecoration: "underline" }}>Results</Link>.</p>
    </div>

    <div className="grid gap-4 lg:grid-cols-2">
      <div className="rounded-xl border bg-card text-card-foreground shadow p-6">
        <h2 className="text-lg font-semibold tracking-tight">SGPA calculator</h2>
        {manualNote && <p className="text-muted-foreground text-sm">{manualNote} <button type="button" className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 h-9 px-4 py-2 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground" onClick={loadManualGrades}>Load manual grades</button></p>}
        {rows.map((r, i) => (
          <div className="flex items-center gap-3 flex-wrap" key={i} style={{ marginBottom: 10 }}>
            <input aria-label="Subject" placeholder="Subject" value={r.subject} style={{ flex: 2, minWidth: 130 }}
              className="flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" onChange={e => setRows(rows.map((x, j) => j === i ? { ...x, subject: e.target.value } : x))} />
            <input aria-label="Credits" type="number" min={0} max={10} value={r.credits} style={{ width: 76 }}
              className="flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" onChange={e => setRows(rows.map((x, j) => j === i ? { ...x, credits: Number(e.target.value) } : x))} />
            <select aria-label="Grade" value={r.grade} className="flex h-9 w-full items-center justify-between whitespace-nowrap rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50 flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" style={{ width: 84 }}
              onChange={e => setRows(rows.map((x, j) => j === i ? { ...x, grade: e.target.value } : x))}>
              {GRADES.map(g => <option key={g}>{g}</option>)}
            </select>
            <button type="button" className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 h-9 px-4 py-2 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground" aria-label="Remove subject" onClick={() => setRows(rows.filter((_, j) => j !== i))}>×</button>
          </div>
        ))}
        <div className="flex items-center gap-3 flex-wrap">
          <button type="button" className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 h-9 px-4 py-2 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground" onClick={() => setRows([...rows, blank()])}>+ Add subject</button>
          <span className="inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold bg-secondary text-secondary-foreground">SGPA {calc.sgpa} · {calc.credits} credits</span>
        </div>
        <p className="text-muted-foreground text-sm" style={{ marginBottom: 0 }}>Grade points: O/A+ = 10, A = 9, B+ = 8, B = 7, C+ = 6, C = 5, D = 4, F = 0.</p>
      </div>

      <div className="rounded-xl border bg-card text-card-foreground shadow p-6">
        <h2 className="text-lg font-semibold tracking-tight">Target CGPA planner</h2>
        <div className="grid gap-2 mb-4">
          <Label htmlFor="targetCgpa">Target CGPA: <strong>{targetCgpa.toFixed(2)}</strong></Label>
          <input id="targetCgpa" type="range" min={6} max={10} step={0.05} value={targetCgpa} className="w-full accent-foreground"
            onChange={e => setTargetCgpa(Number(e.target.value))} />
        </div>
        <div className="grid gap-2 mb-4">
          <Label htmlFor="nextCredits">Credits next semester</Label>
          <input id="nextCredits" type="number" min={1} max={40} value={nextCredits}
            onChange={e => setNextCredits(Number(e.target.value))} />
        </div>
        {currentCgpa > 0 && needed !== null ? <>
          <div className="text-sm font-medium text-muted-foreground">Required SGPA next semester</div>
          <div className="mt-1 text-2xl font-bold tracking-tight tabular-nums">{needed}</div>
          <p className="text-muted-foreground" style={{ margin: 0 }}>
            {needed <= 0 ? "Target already secured even with a zero next semester."
              : needed > 10 ? "Not reachable in one semester — spread it over more semesters or lower the target."
              : needed > 9.5 ? "Very ambitious — needs near-perfect grades."
              : "Achievable with consistent grades."}
          </p>
          <p className="text-muted-foreground text-sm">With the calculator SGPA above ({calc.sgpa}), your CGPA would become <strong>{projected}</strong>.</p>
        </> : <p className="text-muted-foreground" style={{ margin: 0 }}>Planner needs your current CGPA from Results.</p>}
      </div>
    </div>
  </>);
}
