import { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell } from "@/components/ui/table";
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
      <span className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold bg-secondary text-secondary-foreground ${live ? "" : ""}}`}>
        {live ? "Live data · students.cuchd.in" : "Not loaded — sign in"}
      </span>
      <span className="text-muted-foreground text-sm" style={{ marginLeft: 8 }}>
        {r.semesters.length} semester{r.semesters.length === 1 ? "" : "s"} on record
      </span>
    </p>
    {r.error && <div className="mb-4 rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive" role="alert" style={{ marginBottom: 16 }}>{r.error}</div>}
    <ResultControls live={live} types={r.resultTypes} />
    <div className="rounded-xl border bg-card text-card-foreground shadow p-6 mb-4"><div className="flex flex-wrap items-center gap-4">
      <span className="h-20 w-20 rounded-full border object-cover" aria-label="Profile photo">{name.split(" ").map(w => w[0]).filter(Boolean).slice(0, 2).join("") || "CU"}</span>
      <div>
        <div style={{ fontSize: 20, fontWeight: 650, letterSpacing: "-.02em" }}>{name}</div>
        <div className="text-muted-foreground">{[h.program, uid ? `UID ${uid}` : ""].filter(Boolean).join(" · ")}</div>
        {(h.fatherName || h.motherName) && (
          <div className="text-muted-foreground text-sm">Father: {h.fatherName || "—"} · Mother: {h.motherName || "—"}</div>
        )}
      </div>
      <div style={{ flex: 1 }} />
      <div style={{ textAlign: "right" }}><div className="text-sm font-medium text-muted-foreground">CGPA</div><div className="mt-1 text-2xl font-bold tracking-tight tabular-nums" style={{ margin: 0 }}>{fmt(r.cgpa)}</div></div>
    </div></div>
    {r.semesters.length ? (<>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 mb-4">
        {[...r.semesters].reverse().map(s => <div className="rounded-xl border bg-card text-card-foreground shadow p-6" key={s.semester || "unknown"}>
          <div className="text-sm font-medium text-muted-foreground">{s.semester ? `Semester ${s.semester}` : "Semester"}</div>
          <div className="mt-1 text-2xl font-bold tracking-tight tabular-nums">{fmt(s.sgpa)}</div>
          <p className="text-muted-foreground text-sm">SGPA{s.sgpaSource === "computed" ? " (computed from grades)" : ""} · {s.credits} credits</p>
        </div>)}
      </div>
      {r.semesters.map(s => <div className="rounded-xl border bg-card text-card-foreground shadow p-6 mb-4" key={s.semester || "unknown"} style={{ padding: 8 }}>
        <h2 style={{ padding: "12px 12px 0" }}>{s.semester ? `Semester ${s.semester}` : "Semester"} <span className="text-muted-foreground" style={{ fontWeight: 500 }}>· SGPA {fmt(s.sgpa)}{s.sgpaSource === "computed" ? " (computed)" : ""}</span></h2>
        <div className="relative w-full overflow-x-auto"><Table>
          <TableHeader><TableRow><TableHead>Subject Code</TableHead><TableHead>Subject Name</TableHead><TableHead>Credits</TableHead><TableHead>Grade</TableHead></TableRow></TableHeader>
          <TableBody>{s.subjects.map((x: any, i: number) => <TableRow key={`${x.code}-${i}`}><TableCell className="text-muted-foreground">{x.code || "—"}</TableCell><TableCell><strong>{x.subject || "—"}</strong></TableCell><TableCell>{x.credits || "—"}</TableCell><TableCell>{x.grade ? <span className="inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold bg-secondary text-secondary-foreground">{x.grade}</span> : "—"}</TableCell></TableRow>)}</TableBody>
        </Table></div>
      </div>)}
    </>) : (
      <div className="rounded-xl border bg-card text-card-foreground shadow p-6 mb-4"><p className="text-muted-foreground" style={{ margin: 0 }}>
        No result{live ? " found on your CU portal result page yet" : " to show"}.
        {live ? " If the portal shows your result under a different Result Type, open Result (Regular) on students.cuchd.in." : ""}
      </p></div>
    )}
    {r.disclaimer && <p className="text-muted-foreground text-sm">{r.disclaimer}</p>}
  </>);
}
