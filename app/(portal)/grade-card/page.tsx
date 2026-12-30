import { PageHead } from "@/components/chrome";
import { getResults, getProfile } from "@/lib/upstream";
import { resultsPayload } from "@/lib/data";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

const fmt = (v: number) => (v > 0 ? v.toFixed(2) : "—");

export default async function GradeCardPage() {
  const session = await getSession();
  // Same live result.aspx payload as /results in real (local/private)
  // mode; live CU data only.
  const r = session
    ? await resultsPayload(session)
    : { ...(await getResults()), source: "real" as const, error: "" };
  const live = r.source === "real" && !r.error;
  const p = live ? null : await getProfile(session?.uid);
  const sem = r.semesters[0];
  const program = r.header.program || (p ? `${p.program} ${p.branch}` : "");
  const uid = r.header.uid || session?.uid || p?.uid || "";
  return (<>
    <PageHead title="Grade Card" sub={[sem?.semester ? `Semester ${sem.semester}` : "", program, uid].filter(Boolean).join(" · ")} />
    <p style={{ margin: "0 0 16px" }}>
      <span className={`badge ${live ? "blue" : ""}`}>
        {live ? "Live data · students.cuchd.in" : "Not loaded — sign in"}
      </span>
    </p>
    {r.error && <div className="error" role="alert" style={{ marginBottom: 16 }}>{r.error}</div>}
    {sem ? (<>
      <div className="grid c3 mb">
        <div className="card"><div className="stat-label">SGPA{sem.semester ? ` (Sem ${sem.semester})` : ""}</div><div className="stat-value">{fmt(sem.sgpa)}</div>{sem.sgpaSource === "computed" && <p className="muted small">computed from grades</p>}</div>
        <div className="card"><div className="stat-label">CGPA</div><div className="stat-value">{fmt(r.cgpa)}</div></div>
        <div className="card"><div className="stat-label">Credits Earned</div><div className="stat-value">{sem.credits}</div></div>
      </div>
      <div className="card table-wrap" style={{ padding: 6 }}><table>
        <thead><tr><th>Subject Code</th><th>Subject Name</th><th>Grade</th><th>Credits</th></tr></thead>
        <tbody>{sem.subjects.map((s: any, i: number) => <tr key={`${s.code}-${i}`}><td>{s.code || "—"}</td><td>{s.subject || "—"}</td><td>{s.grade ? <span className="badge blue">{s.grade}</span> : "—"}</td><td>{s.credits || "—"}</td></tr>)}</tbody>
      </table></div>
    </>) : (
      <div className="card"><p className="muted" style={{ margin: 0 }}>
        No grade card{live ? " found on your CU portal result page yet" : " to show"}.
      </p></div>
    )}
  </>);
}
