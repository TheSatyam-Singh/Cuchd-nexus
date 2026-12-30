import { PageHead } from "@/components/chrome";
import { attendancePayload } from "@/lib/data";
import { getSession } from "@/lib/auth";
export const dynamic = "force-dynamic";
export default async function Courses() {
  const session = await getSession();
  const a = session ? await attendancePayload(session) : null;
  const subjects = a?.subjects || [];
  return (<><PageHead title="My Courses" sub="Subjects from your live CU attendance record" />
    {a?.error && <div className="error" role="alert">{a.error}</div>}
    {subjects.length ? <div className="grid c2">{subjects.map((s: any, i: number) => (
      <div className="card hover" key={`${s.code}-${i}`}>
        <div className="row spread"><span className="badge">{s.code || "—"}</span><span className="badge blue">{s.eligiblePercent}% eligible</span></div>
        <h2 style={{ marginTop: 14 }}>{s.subject || "—"}</h2>
        <p className="muted" style={{ margin: 0 }}>{s.faculty || "Faculty not listed"} · {s.attended}/{s.total} attended</p>
      </div>))}</div>
    : <div className="card"><p className="muted" style={{ margin: 0 }}>No courses loaded. Sign in with your CU account — courses are read from your live portal record.</p></div>}
  </>);
}
