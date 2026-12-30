import { PageHead } from "@/components/chrome";
import { getProfile } from "@/lib/upstream";
import { profilePayload } from "@/lib/data";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function StudentIdCardPage() {
  const session = await getSession();
  // Same live profile payload as /profile (frmStudentProfile.aspx in real
  // local/private mode, empty until signed in). Read-only upstream.
  const p = session
    ? await profilePayload(session)
    : {
        ...(await getProfile()), fieldsFound: 0, submissionEnabled: false,
        source: "real" as const, error: "",
      };
  const live = p.source === "real" && !p.error;
  const initials = (p.name || p.uid || "?").split(/\s+/).map(w => w[0]).filter(Boolean).slice(0, 2).join("").toUpperCase();
  return (<>
    <PageHead title="Student ID Card" sub="Digital identity card" />
    <p style={{ margin: "0 0 16px" }}>
      <span className={`badge ${live ? "blue" : ""}`}>
        {live ? "Live data · students.cuchd.in" : "Not loaded — sign in"}
      </span>
    </p>
    {p.error && <div className="error" role="alert" style={{ marginBottom: 16 }}>{p.error}</div>}
    <div className="id-card">
      <div className="row spread"><span style={{ fontWeight: 700, letterSpacing: "-.01em" }}>Chandigarh University</span><span className="badge">STUDENT</span></div>
      <div className="row" style={{ margin: "22px 0" }}>
        <span className="avatar" style={{ width: 64, height: 64, fontSize: 22 }}>{initials}</span>
        <div>
          <div style={{ fontSize: 20, fontWeight: 700 }}>{p.name || "—"}</div>
          <div className="muted">{[p.program, p.branch].filter(Boolean).join(" · ") || "—"}</div>
        </div>
      </div>
      <div className="grid c2" style={{ gap: 10 }}>
        <div><div className="muted small">UID</div><strong>{p.uid || "—"}</strong></div>
        <div><div className="muted small">Semester / Section</div><strong>{p.semester || "—"} / {p.section || "—"}</strong></div>
        <div><div className="muted small">Batch</div><strong>{p.batch || "—"}</strong></div>
        <div><div className="muted small">Mentor</div><strong>{p.mentor || "—"}</strong></div>
      </div>
    </div>
  </>);
}
