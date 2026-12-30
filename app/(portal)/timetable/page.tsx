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
      <span className={`badge ${live ? "blue" : ""}`}>
        {live ? "Live data · students.cuchd.in" : "Not loaded — sign in"}
      </span>
      <span className="muted small" style={{ marginLeft: 8 }}>
        {tt.days.length} day{tt.days.length === 1 ? "" : "s"} · {classCount} class{classCount === 1 ? "" : "es"} a week
      </span>
    </p>
    {tt.error && <div className="error" role="alert" style={{ marginBottom: 16 }}>{tt.error}</div>}
    {tt.days.length ? (
      <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))" }}>
        {tt.days.map(d => <div className="card" key={d.day} style={d.day === today ? { borderColor: "var(--good)" } : undefined}>
          <h2>{d.day} {d.day === today && <span className="badge blue">Today</span>}</h2>
          {d.slots.length ? d.slots.map((s, i) => (
            <div className="slot" key={`${s.time}-${s.subject}-${i}`}>
              <div className="muted small">{s.time}{s.end ? `–${s.end}` : ""}</div>
              <strong>{s.subject}</strong>
              {(s.code || s.room || s.faculty) && (
                <div className="muted small">{[s.code, s.room, s.faculty].filter(Boolean).join(" · ")}</div>
              )}
            </div>
          )) : <p className="muted small" style={{ margin: 0 }}>No classes scheduled.</p>}
        </div>)}
      </div>
    ) : (
      <div className="card"><p className="muted" style={{ margin: 0 }}>
        No timetable{live ? " found on your CU portal timetable page yet" : " to show"}.
        {live ? " If the portal shows it under Academics › My Time Table, it will appear here after your next sign-in." : ""}
      </p></div>
    )}
  </>);
}
