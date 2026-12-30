import { PageHead, Progress } from "@/components/chrome";
import { getAttendance } from "@/lib/upstream";
import { attendancePayload } from "@/lib/data";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function Attendance() {
  const session = await getSession();
  // Real mode (local/private, account owner signed in): course-wise summary
  // parsed live from frmStudentCourseWiseAttendanceSummary.aspx (StudentHome
  // table as fallback). Real CU data only.
  const a = session
    ? await attendancePayload(session)
    : { ...(await getAttendance()), source: "real" as const, error: "" };
  const live = a.source === "real" && !a.error;
  const short = a.subjects.filter(s => s.eligiblePercent < 75).length;
  return (<>
    <PageHead title="My Attendance" sub={`Academics › My Attendance · Overall ${a.overall}% (${a.eligibleOverall}% eligible incl. duty leave) · ${a.attended} of ${a.total} lectures attended · 75% minimum required`} />
    <p style={{ margin: "0 0 16px" }}>
      <span className={`badge ${live ? "blue" : ""}`}>
        {live ? "Live data · students.cuchd.in" : "Not loaded — sign in"}
      </span>
      <span className="muted small" style={{ marginLeft: 8 }}>
        {a.subjects.length} subject{a.subjects.length === 1 ? "" : "s"}
        {a.subjects.length ? ` · ${short} below 75% eligible` : ""}
      </span>
    </p>
    {a.error && <div className="error" role="alert" style={{ marginBottom: 16 }}>{a.error}</div>}
    {a.subjects.length ? (
      <div className="card" style={{ padding: 8 }}>
        <div className="table-wrap"><table>
          <thead><tr><th>Subject</th><th>Faculty</th><th>Present</th><th>Total</th><th>Duty Leave</th><th style={{ minWidth: 160 }}>Progress</th><th>%</th><th>Eligible %</th><th>Status</th></tr></thead>
          <tbody>{a.subjects.map((s, i) => <tr key={`${s.code}-${i}`}>
            <td><strong>{s.subject || "—"}</strong><br /><span className="muted small">{s.code || "—"}</span></td>
            <td className="muted">{s.faculty || "—"}</td>
            <td>{s.attended}</td><td>{s.total}</td><td>{s.dutyLeave || "—"}</td>
            <td><Progress value={s.eligiblePercent} /></td>
            <td>{s.percent}%</td><td><strong>{s.eligiblePercent}%</strong></td>
            <td>{s.eligiblePercent >= 75 ? <span className="badge blue">Safe</span> : <span className="badge red">Short</span>}</td></tr>)}
          </tbody></table></div>
      </div>
    ) : (
      <div className="card"><p className="muted" style={{ margin: 0 }}>
        No attendance{live ? " found on your CU portal attendance page yet" : " to show"}.
        {live ? " If the portal shows it under Academics › My Attendance, it will appear here after your next sign-in." : ""}
      </p></div>
    )}
    <p className="muted small mt">Tip: subjects below 75% eligible need medical/approved leave or extra classes before the end-semester exams. Duty leave counts toward Eligible %.</p>
  </>);
}
