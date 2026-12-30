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
      <span className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold bg-secondary text-secondary-foreground ${live ? "" : ""}}`}>
        {live ? "Live data · students.cuchd.in" : "Not loaded — sign in"}
      </span>
    </p>
    {p.error && <div className="mb-4 rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive" role="alert" style={{ marginBottom: 16 }}>{p.error}</div>}
    <div className="mx-auto max-w-md overflow-hidden rounded-2xl border bg-card shadow-lg">
      <div className="flex items-center gap-3 justify-between"><span style={{ fontWeight: 700, letterSpacing: "-.01em" }}>Chandigarh University</span><span className="inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold bg-secondary text-secondary-foreground">STUDENT</span></div>
      <div className="flex items-center gap-3" style={{ margin: "22px 0" }}>
        <span className="avatar" style={{ width: 64, height: 64, fontSize: 22 }}>{initials}</span>
        <div>
          <div style={{ fontSize: 20, fontWeight: 700 }}>{p.name || "—"}</div>
          <div className="text-muted-foreground">{[p.program, p.branch].filter(Boolean).join(" · ") || "—"}</div>
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2" style={{ gap: 10 }}>
        <div><div className="text-muted-foreground text-sm">UID</div><strong>{p.uid || "—"}</strong></div>
        <div><div className="text-muted-foreground text-sm">Semester / Section</div><strong>{p.semester || "—"} / {p.section || "—"}</strong></div>
        <div><div className="text-muted-foreground text-sm">Batch</div><strong>{p.batch || "—"}</strong></div>
        <div><div className="text-muted-foreground text-sm">Mentor</div><strong>{p.mentor || "—"}</strong></div>
      </div>
    </div>
  </>);
}
