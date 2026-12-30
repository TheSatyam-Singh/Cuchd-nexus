import { PageHead } from "@/components/chrome";
import { getTimetable } from "@/lib/upstream";
import { timetablePayload } from "@/lib/data";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function Timetable() {
  const session = await getSession();
  // Real mode (local/private, account owner signed in): weekly timetable
  // parsed live from frmMyTimeTable.aspx. Real CU data only.
  // Read-only upstream.
  const tt = session
    ? await timetablePayload(session)
    : { ...(await getTimetable()), source: "real" as const, error: "" };
  const live = tt.source === "real" && !tt.error;
  const today = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][new Date().getDay()];
  const classCount = tt.days.reduce((a, d) => a + d.slots.length, 0);
  return (<>
    <PageHead title="My Time Table" sub="Academics › My Time Table · Weekly class schedule" />
    <p style={{ margin: "0 0 16px" }}>
      <span className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold bg-secondary text-secondary-foreground ${live ? "" : ""}}`}>
        {live ? "Live data · students.cuchd.in" : "Not loaded — sign in"}
      </span>
      <span className="text-muted-foreground text-sm" style={{ marginLeft: 8 }}>
        {tt.days.length} day{tt.days.length === 1 ? "" : "s"} · {classCount} class{classCount === 1 ? "" : "es"} a week
      </span>
    </p>
    {tt.error && <div className="mb-4 rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive" role="alert" style={{ marginBottom: 16 }}>{tt.error}</div>}
    {tt.days.length ? (
      <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))" }}>
        {tt.days.map(d => <div className="rounded-xl border bg-card text-card-foreground shadow p-6" key={d.day} style={d.day === today ? { borderColor: "rgb(16 185 129)" } : undefined}>
          <h2 className="text-lg font-semibold tracking-tight">{d.day} {d.day === today && <span className="inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold bg-secondary text-secondary-foreground">Today</span>}</h2>
          {d.slots.length ? d.slots.map((s, i) => (
            <div className="mb-2 rounded-lg border p-3" key={`${s.time}-${s.subject}-${i}`}>
              <div className="text-muted-foreground text-sm">{s.time}{s.end ? `–${s.end}` : ""}</div>
              <strong>{s.subject}</strong>
              {(s.code || s.room || s.faculty) && (
                <div className="text-muted-foreground text-sm">{[s.code, s.room, s.faculty].filter(Boolean).join(" · ")}</div>
              )}
            </div>
          )) : <p className="text-muted-foreground text-sm" style={{ margin: 0 }}>No classes scheduled.</p>}
        </div>)}
      </div>
    ) : (
      <div className="rounded-xl border bg-card text-card-foreground shadow p-6"><p className="text-muted-foreground" style={{ margin: 0 }}>
        No timetable{live ? " found on your CU portal timetable page yet" : " to show"}.
        {live ? " If the portal shows it under Academics › My Time Table, it will appear here after your next sign-in." : ""}
      </p></div>
    )}
  </>);
}
