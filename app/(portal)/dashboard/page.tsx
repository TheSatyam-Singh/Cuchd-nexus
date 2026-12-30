import Link from "next/link";
import { Progress, AnnouncementModal, Stories } from "@/components/chrome";
import { PortalForm } from "@/components/portal-form";
import { homePayload } from "@/lib/data";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";
const inr = (n: number) => "₹" + Number(n || 0).toLocaleString("en-IN");

export default async function Dashboard() {
  const session = await getSession();
  const d: any = await homePayload(session);
  const first = (d.profile?.name || session?.uid || "Student").split(" ")[0];
  return (<>
    <AnnouncementModal title={d.notifications[0]?.title || ""} body={d.notifications[0]?.body || ""} />
    <Stories />
    <div className="card">
      <div className="post-head">
        <span className="avatar">{(session?.uid || "CU").slice(0, 2).toUpperCase()}</span>
        <div><div className="who">Hi, {first}</div>
        <div className="when">{[d.profile?.program, d.profile?.branch, d.currentSemester ? `Semester ${d.currentSemester}` : "", session?.uid].filter(Boolean).join(" · ") || "Sign in to load your live portal home"}</div></div>
        <span className="badge blue" style={{ marginLeft: "auto" }}>● Live CU data</span>
      </div>
      {d.error && <div className="error" role="alert" style={{ margin: 0 }}>{d.error}{" "}
        <Link href="/login?expired=1" style={{ textDecoration: "underline", fontWeight: 700 }}>Sign in again</Link></div>}
      <div className="reactions">
        <span className="reaction">🎓 CGPA <b>{d.currentCgpa ? Number(d.currentCgpa).toFixed(2) : "—"}</b></span>
        <span className="reaction">✓ Attendance <b>{d.attendancePercent ? `${d.attendancePercent}%` : "—"}</b></span>
        <span className="reaction">₹ Pending fee <b>{inr(d.pendingFee)}</b></span>
        <span className="reaction">🔔 Notifications <b>{d.notificationCount || 0}</b></span>
      </div>
    </div>

    <div className="grid c4">
      <Link href="/grade-card" className="card hover"><div className="stat-label">Current CGPA</div><div className="stat-value">{d.currentCgpa ? Number(d.currentCgpa).toFixed(2) : "—"}</div><p className="muted small">Across all semesters</p></Link>
      <Link href="/courses" className="card hover"><div className="stat-label">Current Semester</div><div className="stat-value">{d.currentSemester || "—"}</div><p className="muted small">{session?.uid || ""}</p></Link>
      <Link href="/fee-payment" className="card hover"><div className="stat-label">Pending Fee</div><div className="stat-value">{inr(d.pendingFee)}</div><p className="muted small">From accounts statement</p></Link>
      <Link href="/notices" className="card hover"><div className="stat-label">Notifications</div><div className="stat-value">{d.notificationCount || 0}</div><p className="muted small">{d.notifications[0]?.title || "No new notifications"}</p></Link>
    </div>

    {d.notifications.slice(0, 3).map((n: any, i: number) => (
      <article className="card" key={n.id || i}>
        <div className="post-head"><span className="chip blue" aria-hidden>🔔</span>
          <div><div className="who">Chandigarh University</div><div className="when">{n.date || "Notification"}{n.tag ? ` · ${n.tag}` : ""}</div></div></div>
        <strong>{n.title}</strong>
        {n.body && <p className="muted" style={{ margin: "6px 0 0" }}>{n.body}</p>}
        <div className="reactions"><Link className="reaction" href="/notices">👀 <b>View all</b></Link></div>
      </article>
    ))}

    <div className="card">
      <div className="row spread wrap"><h2 style={{ margin: 0 }}>My Course &amp; Attendance</h2>
        <Link className="muted small" href="/attendance">View Attendance Detail →</Link></div>
      {d.courseAttendance.length ? (
        <div className="table-wrap" style={{ marginTop: 12 }}><table>
          <thead><tr><th>Subject Code</th><th>Subject Name</th><th>Present</th><th>Total</th><th>Duty Leave</th><th>Eligible %</th><th><span className="sr-only">Attendance bar</span></th></tr></thead>
          <tbody>{d.courseAttendance.map((s: any, i: number) => (
            <tr key={`${s.subjectCode}-${i}`}><td>{s.subjectCode}</td><td>{s.subjectName}</td><td>{s.present}</td><td>{s.total}</td><td>{s.dutyLeave}</td>
            <td><strong>{s.eligiblePercent}%</strong></td><td style={{ minWidth: 110 }}><Progress value={s.eligiblePercent} /></td></tr>
          ))}</tbody>
        </table></div>
      ) : <p className="muted">No attendance loaded yet — it appears here live after sign-in.</p>}
      <div className="reactions"><Link className="reaction" href="/predictor">◎ <b>Predictor</b></Link>
        <Link className="reaction" href="/today">◷ <b>Today</b></Link></div>
    </div>

    <div className="grid c2">
      <div className="card">
        <div className="row spread"><h2 style={{ margin: 0 }}>Mentor Details</h2><Link className="muted small" href="/mentor">Full details →</Link></div>
        <div className="table-wrap" style={{ marginTop: 8 }}><table><tbody>
          <tr><td className="muted">E.Code</td><td>{d.mentor?.eCode || "—"}</td></tr>
          <tr><td className="muted">Name</td><td style={{ fontWeight: 700 }}>{d.mentor?.name || "—"}</td></tr>
          <tr><td className="muted">Designation</td><td>{d.mentor?.designation || "—"}</td></tr>
          <tr><td className="muted">Contact No</td><td>{d.mentor?.contactNo || "—"}</td></tr>
          <tr><td className="muted">Email Id</td><td>{d.mentor?.email || "—"}</td></tr>
        </tbody></table></div>
      </div>
      <div className="card">
        <h2>Today&apos;s Classes</h2>
        {d.upcomingClasses.length ? d.upcomingClasses.map((c: any, i: number) => (
          <div className="slot row spread" key={`${c.time}-${c.subject}-${i}`}>
            <span><strong>{c.subject}</strong><br /><span className="muted small">{c.room}{c.faculty ? ` · ${c.faculty}` : ""}</span></span>
            <span className="badge">{c.time}{c.end ? `–${c.end}` : ""}</span></div>
        )) : <p className="muted">No classes loaded for today.</p>}
        <div className="reactions"><Link className="reaction" href="/timetable">▦ <b>Full timetable</b></Link></div>
      </div>
    </div>

    <div className="grid c2">
      <div className="card"><h2>New Query</h2>
        <PortalForm endpoint="/api/portal/queries" submitLabel="Save Query Draft" fields={[
          { name: "category", label: "Category", type: "select", options: d.queryCategories, required: true },
          { name: "type", label: "Type", type: "select", options: d.queryTypes, required: true },
          { name: "subject", label: "Subject", required: true },
          { name: "description", label: "Description", type: "textarea", required: true },
        ]} />
      </div>
      <div className="card">
        <div className="row spread"><h2 style={{ margin: 0 }}>Your Query History</h2><Link className="muted small" href="/queries">View All →</Link></div>
        {d.queries.length ? (
          <div className="table-wrap" style={{ marginTop: 12 }}><table>
            <thead><tr><th>Query No</th><th>Date</th><th>Subject</th><th>Status</th><th>Forward To</th></tr></thead>
            <tbody>{d.queries.map((q: any, i: number) => <tr key={q.queryNo || i}><td>{q.queryNo}</td><td>{q.date}</td><td>{q.subject}</td><td><span className="badge">{q.status}</span></td><td>{q.forwardTo}</td></tr>)}</tbody>
          </table></div>
        ) : <p className="muted">No queries loaded — your live query history appears here after sign-in.</p>}
      </div>
    </div>
  </>);
}
