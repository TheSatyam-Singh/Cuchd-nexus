"use client";
import { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell } from "@/components/ui/table";
import { Label } from "@/components/ui/label";
import { useMemo, useState } from "react";
import { predictAll, whatIf, type AttendanceSubject } from "@/lib/predictor";
import { Progress } from "@/components/chrome";

const STATUS_LABEL = { safe: "Safe", warning: "Warning", danger: "Danger" } as const;

/** Predictive attendance panel: target slider, can-miss / must-attend,
 * color-coded status and a what-if simulator. Used with portal data
 * (/predictor) and manual data (/manual) alike. */
export function PredictorPanel({ subjects, initialTarget = 75 }: { subjects: AttendanceSubject[]; initialTarget?: number }) {
  const [target, setTarget] = useState(initialTarget);
  const [missNext, setMissNext] = useState(3);
  const [attendNext, setAttendNext] = useState(5);
  const result = useMemo(() => predictAll(subjects, target), [subjects, target]);
  const o = result.overall;
  const sim = whatIf(o.attended, o.total, missNext, attendNext);

  if (!subjects.length) return <div className="rounded-xl border bg-card text-card-foreground shadow p-6"><p className="text-muted-foreground" style={{ margin: 0 }}>No attendance data yet.</p></div>;
  return (
    <div>
      <div className="rounded-xl border bg-card text-card-foreground shadow p-6 mb-4">
        <div className="flex items-center gap-3 justify-between flex-wrap">
          <div>
            <div className="text-sm font-medium text-muted-foreground">Overall attendance</div>
            <div className="mt-1 text-2xl font-bold tracking-tight tabular-nums">{o.percent}%</div>
            <div className="text-muted-foreground text-sm">{o.attended} of {o.total} lectures attended</div>
          </div>
          <span className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold bg-secondary text-secondary-foreground status-${o.status}}`}>{STATUS_LABEL[o.status]}</span>
        </div>
        <div className="grid gap-2 mb-4" style={{ marginTop: 16 }}>
          <Label htmlFor="target">Target attendance: <strong>{target}%</strong></Label>
          <input id="target" type="range" min={50} max={95} step={1} value={target}
            onChange={e => setTarget(Number(e.target.value))} className="w-full accent-foreground" aria-valuetext={`${target}%`} />
          <div className="flex items-center gap-3 justify-between text-muted-foreground text-sm"><span>50%</span><span>75% (usual minimum)</span><span>95%</span></div>
        </div>
        <div className="grid gap-4 md:grid-cols-3" style={{ marginTop: 8 }}>
          <div className="rounded-lg border p-4"><div className="text-sm font-medium text-muted-foreground">Can afford to miss</div>
            <div className="mt-1 text-2xl font-bold tracking-tight tabular-nums">{o.canMiss}</div><div className="text-muted-foreground text-sm">more classes, staying ≥ {target}%</div></div>
          <div className="rounded-lg border p-4"><div className="text-sm font-medium text-muted-foreground">Must attend</div>
            <div className="mt-1 text-2xl font-bold tracking-tight tabular-nums">{o.mustAttend === null ? "—" : o.mustAttend}</div>
            <div className="text-muted-foreground text-sm">{o.mustAttend === null ? "target unreachable" : o.mustAttend === 0 ? "already at target" : `classes in a row to reach ${target}%`}</div></div>
          <div className="rounded-lg border p-4"><div className="text-sm font-medium text-muted-foreground">Status</div>
            <div className="mt-1 text-2xl font-bold tracking-tight tabular-nums" style={{ fontSize: 22 }}>{STATUS_LABEL[o.status]}</div>
            <div className="text-muted-foreground text-sm">{o.status === "safe" ? "Comfortably above target" : o.status === "warning" ? "Close to the line — plan leaves carefully" : "Below target — attend upcoming classes"}</div></div>
        </div>
        <div className="mt-6 rounded-lg border bg-muted/40 p-4">
          <h2 style={{ marginBottom: 8 }}>What-if simulator</h2>
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="grid gap-2 mb-4" style={{ margin: 0 }}>
              <Label htmlFor="miss">If I miss the next <strong>{missNext}</strong> classes</Label>
              <input id="miss" type="range" min={0} max={20} value={missNext} onChange={e => setMissNext(Number(e.target.value))} className="w-full accent-foreground" />
              <p className="text-muted-foreground text-sm" style={{ margin: "4px 0 0" }}>Overall becomes <strong className={sim.afterMiss < target ? "text-destructive" : "text-emerald-600 dark:text-emerald-400"}>{sim.afterMiss}%</strong></p>
            </div>
            <div className="grid gap-2 mb-4" style={{ margin: 0 }}>
              <Label htmlFor="attend">If I attend the next <strong>{attendNext}</strong> classes</Label>
              <input id="attend" type="range" min={0} max={20} value={attendNext} onChange={e => setAttendNext(Number(e.target.value))} className="w-full accent-foreground" />
              <p className="text-muted-foreground text-sm" style={{ margin: "4px 0 0" }}>Overall becomes <strong className={sim.afterAttend < target ? "text-destructive" : "text-emerald-600 dark:text-emerald-400"}>{sim.afterAttend}%</strong></p>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-card text-card-foreground shadow p-6" style={{ padding: 8 }}>
        <div className="relative w-full overflow-x-auto">
          <Table>
            <TableHeader><TableRow><TableHead>Subject</TableHead><TableHead>Attended</TableHead><TableHead style={{ minWidth: 130 }}>Progress</TableHead><TableHead>%</TableHead><TableHead>Can miss</TableHead><TableHead>Must attend</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
            <TableBody>
              {result.subjects.map(s => (
                <TableRow key={s.code + s.subject}>
                  <TableCell><strong>{s.subject}</strong><br /><span className="text-muted-foreground text-sm">{s.code}</span></TableCell>
                  <TableCell>{s.attended}/{s.total}</TableCell>
                  <TableCell><Progress value={s.percent} /></TableCell>
                  <TableCell><strong>{s.percent}%</strong></TableCell>
                  <TableCell>{s.canMiss}</TableCell>
                  <TableCell>{s.mustAttend === null ? "—" : s.mustAttend}</TableCell>
                  <TableCell><span className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold bg-secondary text-secondary-foreground status-${s.status}}`}>{STATUS_LABEL[s.status]}</span></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
      <p className="text-muted-foreground text-sm mt-4">Prediction math: can-miss is the largest x with present/(total+x) ≥ target; must-attend is the smallest y with (present+y)/(total+y) ≥ target.</p>
    </div>
  );
}
