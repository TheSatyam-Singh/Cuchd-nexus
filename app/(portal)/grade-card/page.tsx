import { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell } from "@/components/ui/table";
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
      <span className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold bg-secondary text-secondary-foreground ${live ? "" : ""}}`}>
        {live ? "Live data · students.cuchd.in" : "Not loaded — sign in"}
      </span>
    </p>
    {r.error && <div className="mb-4 rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive" role="alert" style={{ marginBottom: 16 }}>{r.error}</div>}
    {sem ? (<>
      <div className="grid gap-4 md:grid-cols-3 mb-4">
        <div className="rounded-xl border bg-card text-card-foreground shadow p-6"><div className="text-sm font-medium text-muted-foreground">SGPA{sem.semester ? ` (Sem ${sem.semester})` : ""}</div><div className="mt-1 text-2xl font-bold tracking-tight tabular-nums">{fmt(sem.sgpa)}</div>{sem.sgpaSource === "computed" && <p className="text-muted-foreground text-sm">computed from grades</p>}</div>
        <div className="rounded-xl border bg-card text-card-foreground shadow p-6"><div className="text-sm font-medium text-muted-foreground">CGPA</div><div className="mt-1 text-2xl font-bold tracking-tight tabular-nums">{fmt(r.cgpa)}</div></div>
        <div className="rounded-xl border bg-card text-card-foreground shadow p-6"><div className="text-sm font-medium text-muted-foreground">Credits Earned</div><div className="mt-1 text-2xl font-bold tracking-tight tabular-nums">{sem.credits}</div></div>
      </div>
      <div className="rounded-xl border bg-card text-card-foreground shadow p-6 relative w-full overflow-x-auto" style={{ padding: 6 }}><Table>
        <TableHeader><TableRow><TableHead>Subject Code</TableHead><TableHead>Subject Name</TableHead><TableHead>Grade</TableHead><TableHead>Credits</TableHead></TableRow></TableHeader>
        <TableBody>{sem.subjects.map((s: any, i: number) => <TableRow key={`${s.code}-${i}`}><TableCell>{s.code || "—"}</TableCell><TableCell>{s.subject || "—"}</TableCell><TableCell>{s.grade ? <span className="inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold bg-secondary text-secondary-foreground">{s.grade}</span> : "—"}</TableCell><TableCell>{s.credits || "—"}</TableCell></TableRow>)}</TableBody>
      </Table></div>
    </>) : (
      <div className="rounded-xl border bg-card text-card-foreground shadow p-6"><p className="text-muted-foreground" style={{ margin: 0 }}>
        No grade card{live ? " found on your CU portal result page yet" : " to show"}.
      </p></div>
    )}
  </>);
}
