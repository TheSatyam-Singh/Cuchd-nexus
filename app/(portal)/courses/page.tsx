import { PageHead } from "@/components/chrome";
import { attendancePayload } from "@/lib/data";
import { getSession } from "@/lib/auth";
export const dynamic = "force-dynamic";
export default async function Courses() {
  const session = await getSession();
  const a = session ? await attendancePayload(session) : null;
  const subjects = a?.subjects || [];
  return (<><PageHead title="My Courses" sub="Subjects from your live CU attendance record" />
    {a?.error && <div className="mb-4 rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive" role="alert">{a.error}</div>}
    {subjects.length ? <div className="grid gap-4 lg:grid-cols-2">{subjects.map((s: any, i: number) => (
      <div className="rounded-xl border bg-card text-card-foreground shadow p-6 transition-colors hover:border-foreground/30" key={`${s.code}-${i}`}>
        <div className="flex items-center gap-3 justify-between"><span className="inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold bg-secondary text-secondary-foreground">{s.code || "—"}</span><span className="inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold bg-secondary text-secondary-foreground">{s.eligiblePercent}% eligible</span></div>
        <h2 style={{ marginTop: 14 }}>{s.subject || "—"}</h2>
        <p className="text-muted-foreground" style={{ margin: 0 }}>{s.faculty || "Faculty not listed"} · {s.attended}/{s.total} attended</p>
      </div>))}</div>
    : <div className="rounded-xl border bg-card text-card-foreground shadow p-6"><p className="text-muted-foreground" style={{ margin: 0 }}>No courses loaded. Sign in with your CU account — courses are read from your live portal record.</p></div>}
  </>);
}
