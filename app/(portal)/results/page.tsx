import { PageHead } from "@/components/chrome";
import { ResultControls } from "@/components/result-controls";
import { getResults } from "@/lib/upstream";
import { resultsPayload } from "@/lib/data";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

const fmt = (v: number) => (v > 0 ? v.toFixed(2) : "—");

export default async function Results() {
  const session = await getSession();
  // Real mode (local/private, account owner signed in): identity header,
  // CGPA and per-semester subject tables parsed live from result.aspx.
  // Real CU data only.
  const r = session
    ? await resultsPayload(session)
    : { ...(await getResults()), source: "real" as const, error: "" };
  const live = r.source === "real" && !r.error;
  const h = r.header;
  const name = h.name || session?.name || "Student";
  const uid = h.uid || session?.uid || "";
  return (<>
    <PageHead title="Result (Regular)" sub="Examination › Result › Result (Regular)" />
    <p style={{ margin: "0 0 16px" }}>
      <span className={`badge ${live ? "blue" : ""}`}>
        {live ? "Live data · students.cuchd.in" : "Not loaded — sign in"}
      </span>
      <span className="muted small" style={{ marginLeft: 8 }}>
        {r.semesters.length} semester{r.semesters.length === 1 ? "" : "s"} on record
      </span>
    </p>
    {r.error && <div className="error" role="alert" style={{ marginBottom: 16 }}>{r.error}</div>}
    <ResultControls live={live} types={r.resultTypes} />
    <div className="card mb"><div className="profile-head">
      <span className="profile-photo" aria-label="Profile photo">{name.split(" ").map(w => w[0]).filter(Boolean).slice(0, 2).join("") || "CU"}</span>
      <div>
        <div style={{ fontSize: 20, fontWeight: 650, letterSpacing: "-.02em" }}>{name}</div>
        <div className="muted">{[h.program, uid ? `UID ${uid}` : ""].filter(Boolean).join(" · ")}</div>
        {(h.fatherName || h.motherName) && (
          <div className="muted small">Father: {h.fatherName || "—"} · Mother: {h.motherName || "—"}</div>
        )}
      </div>
      <div style={{ flex: 1 }} />
      <div style={{ textAlign: "right" }}><div className="stat-label">CGPA</div><div className="stat-value" style={{ margin: 0 }}>{fmt(r.cgpa)}</div></div>
    </div></div>
    {r.semesters.length ? (<>
      <div className="grid c4 mb">
        {[...r.semesters].reverse().map(s => <div className="card" key={s.semester || "unknown"}>
          <div className="stat-label">{s.semester ? `Semester ${s.semester}` : "Semester"}</div>
          <div className="stat-value">{fmt(s.sgpa)}</div>
          <p className="muted small">SGPA{s.sgpaSource === "computed" ? " (computed from grades)" : ""} · {s.credits} credits</p>
        </div>)}
      </div>
      {r.semesters.map(s => <div className="card mb" key={s.semester || "unknown"} style={{ padding: 8 }}>
        <h2 style={{ padding: "12px 12px 0" }}>{s.semester ? `Semester ${s.semester}` : "Semester"} <span className="muted" style={{ fontWeight: 500 }}>· SGPA {fmt(s.sgpa)}{s.sgpaSource === "computed" ? " (computed)" : ""}</span></h2>
        <div className="table-wrap"><table>
          <thead><tr><th>Subject Code</th><th>Subject Name</th><th>Credits</th><th>Grade</th></tr></thead>
          <tbody>{s.subjects.map((x: any, i: number) => <tr key={`${x.code}-${i}`}><td className="muted">{x.code || "—"}</td><td><strong>{x.subject || "—"}</strong></td><td>{x.credits || "—"}</td><td>{x.grade ? <span className="badge">{x.grade}</span> : "—"}</td></tr>)}</tbody>
        </table></div>
      </div>)}
    </>) : (
      <div className="card mb"><p className="muted" style={{ margin: 0 }}>
        No result{live ? " found on your CU portal result page yet" : " to show"}.
        {live ? " If the portal shows your result under a different Result Type, open Result (Regular) on students.cuchd.in." : ""}
      </p></div>
    )}
    {r.disclaimer && <p className="muted small">{r.disclaimer}</p>}
  </>);
}
