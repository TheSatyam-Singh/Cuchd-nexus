"use client";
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

  if (!subjects.length) return <div className="card"><p className="muted" style={{ margin: 0 }}>No attendance data yet.</p></div>;
  return (
    <div>
      <div className="card mb">
        <div className="row spread wrap">
          <div>
            <div className="stat-label">Overall attendance</div>
            <div className="stat-value">{o.percent}%</div>
            <div className="muted small">{o.attended} of {o.total} lectures attended</div>
          </div>
          <span className={`badge status-${o.status}`}>{STATUS_LABEL[o.status]}</span>
        </div>
        <div className="field" style={{ marginTop: 16 }}>
          <label htmlFor="target">Target attendance: <strong>{target}%</strong></label>
          <input id="target" type="range" min={50} max={95} step={1} value={target}
            onChange={e => setTarget(Number(e.target.value))} className="range" aria-valuetext={`${target}%`} />
          <div className="row spread muted small"><span>50%</span><span>75% (usual minimum)</span><span>95%</span></div>
        </div>
        <div className="grid c3" style={{ marginTop: 8 }}>
          <div className="mini-stat"><div className="stat-label">Can afford to miss</div>
            <div className="stat-value">{o.canMiss}</div><div className="muted small">more classes, staying ≥ {target}%</div></div>
          <div className="mini-stat"><div className="stat-label">Must attend</div>
            <div className="stat-value">{o.mustAttend === null ? "—" : o.mustAttend}</div>
            <div className="muted small">{o.mustAttend === null ? "target unreachable" : o.mustAttend === 0 ? "already at target" : `classes in a row to reach ${target}%`}</div></div>
          <div className="mini-stat"><div className="stat-label">Status</div>
            <div className="stat-value" style={{ fontSize: 22 }}>{STATUS_LABEL[o.status]}</div>
            <div className="muted small">{o.status === "safe" ? "Comfortably above target" : o.status === "warning" ? "Close to the line — plan leaves carefully" : "Below target — attend upcoming classes"}</div></div>
        </div>
        <div className="whatif">
          <h2 style={{ marginBottom: 8 }}>What-if simulator</h2>
          <div className="grid c2">
            <div className="field" style={{ margin: 0 }}>
              <label htmlFor="miss">If I miss the next <strong>{missNext}</strong> classes</label>
              <input id="miss" type="range" min={0} max={20} value={missNext} onChange={e => setMissNext(Number(e.target.value))} className="range" />
              <p className="muted small" style={{ margin: "4px 0 0" }}>Overall becomes <strong className={sim.afterMiss < target ? "text-bad" : "text-good"}>{sim.afterMiss}%</strong></p>
            </div>
            <div className="field" style={{ margin: 0 }}>
              <label htmlFor="attend">If I attend the next <strong>{attendNext}</strong> classes</label>
              <input id="attend" type="range" min={0} max={20} value={attendNext} onChange={e => setAttendNext(Number(e.target.value))} className="range" />
              <p className="muted small" style={{ margin: "4px 0 0" }}>Overall becomes <strong className={sim.afterAttend < target ? "text-bad" : "text-good"}>{sim.afterAttend}%</strong></p>
            </div>
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: 8 }}>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Subject</th><th>Attended</th><th style={{ minWidth: 130 }}>Progress</th><th>%</th><th>Can miss</th><th>Must attend</th><th>Status</th></tr></thead>
            <tbody>
              {result.subjects.map(s => (
                <tr key={s.code + s.subject}>
                  <td><strong>{s.subject}</strong><br /><span className="muted small">{s.code}</span></td>
                  <td>{s.attended}/{s.total}</td>
                  <td><Progress value={s.percent} /></td>
                  <td><strong>{s.percent}%</strong></td>
                  <td>{s.canMiss}</td>
                  <td>{s.mustAttend === null ? "—" : s.mustAttend}</td>
                  <td><span className={`badge status-${s.status}`}>{STATUS_LABEL[s.status]}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <p className="muted small mt">Prediction math: can-miss is the largest x with present/(total+x) ≥ target; must-attend is the smallest y with (present+y)/(total+y) ≥ target.</p>
    </div>
  );
}
