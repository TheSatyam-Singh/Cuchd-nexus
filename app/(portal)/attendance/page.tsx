import { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell } from "@/components/ui/table";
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
      <span className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold bg-secondary text-secondary-foreground ${live ? "" : ""}}`}>
        {live ? "Live data · students.cuchd.in" : "Not loaded — sign in"}
      </span>
      <span className="text-muted-foreground text-sm" style={{ marginLeft: 8 }}>
        {a.subjects.length} subject{a.subjects.length === 1 ? "" : "s"}
        {a.subjects.length ? ` · ${short} below 75% eligible` : ""}
      </span>
    </p>
    {a.error && <div className="mb-4 rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive" role="alert" style={{ marginBottom: 16 }}>{a.error}</div>}
    {a.subjects.length ? (
      <div className="rounded-xl border bg-card text-card-foreground shadow p-6" style={{ padding: 8 }}>
        <div className="relative w-full overflow-x-auto"><Table>
          <TableHeader><TableRow><TableHead>Subject</TableHead><TableHead>Faculty</TableHead><TableHead>Present</TableHead><TableHead>Total</TableHead><TableHead>Duty Leave</TableHead><TableHead style={{ minWidth: 160 }}>Progress</TableHead><TableHead>%</TableHead><TableHead>Eligible %</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
          <TableBody>{a.subjects.map((s, i) => <TableRow key={`${s.code}-${i}`}>
            <TableCell><strong>{s.subject || "—"}</strong><br /><span className="text-muted-foreground text-sm">{s.code || "—"}</span></TableCell>
            <TableCell className="text-muted-foreground">{s.faculty || "—"}</TableCell>
            <TableCell>{s.attended}</TableCell><TableCell>{s.total}</TableCell><TableCell>{s.dutyLeave || "—"}</TableCell>
            <TableCell><Progress value={s.eligiblePercent} /></TableCell>
            <TableCell>{s.percent}%</TableCell><TableCell><strong>{s.eligiblePercent}%</strong></TableCell>
            <TableCell>{s.eligiblePercent >= 75 ? <span className="inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold bg-secondary text-secondary-foreground">Safe</span> : <span className="inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold bg-secondary text-secondary-foreground !bg-destructive/10 !text-destructive border-destructive/30">Short</span>}</TableCell></TableRow>)}
          </TableBody></Table></div>
      </div>
    ) : (
      <div className="rounded-xl border bg-card text-card-foreground shadow p-6"><p className="text-muted-foreground" style={{ margin: 0 }}>
        No attendance{live ? " found on your CU portal attendance page yet" : " to show"}.
        {live ? " If the portal shows it under Academics › My Attendance, it will appear here after your next sign-in." : ""}
      </p></div>
    )}
    <p className="text-muted-foreground text-sm mt-4">Tip: subjects below 75% eligible need medical/approved leave or extra classes before the end-semester exams. Duty leave counts toward Eligible %.</p>
  </>);
}
