import { PageHead } from "@/components/chrome";
import { PortalForm } from "@/components/portal-form";
import { getProfile } from "@/lib/upstream";
import { profilePayload } from "@/lib/data";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function Profile() {
  const session = await getSession();
  // Real mode (local/private, account owner signed in): profile parsed live
  // from frmStudentProfile.aspx. Real CU data only.
  // contact updates below are a local draft, never posted to the portal.
  const p = session
    ? await profilePayload(session)
    : {
        ...(await getProfile()), fieldsFound: 0, submissionEnabled: false,
        source: "real" as const, error: "",
      };
  const live = p.source === "real" && !p.error;
  const dash = (v: string) => v || "—";
  const programLine = [p.program, p.branch].filter(Boolean).join(" ");
  const batchLine = [
    p.batch,
    p.semester ? `Semester ${p.semester}` : "",
    p.section ? `Section ${p.section}` : "",
  ].filter(Boolean).join(" · ");
  const personal: [string, string][] = [
    ["Name", dash(p.name)], ["UID", dash(p.uid)], ["Program", dash(programLine)],
    ["Institute", dash(p.institute)], ["Department", dash(p.department)],
    ["Batch / Semester", dash(batchLine)],
    ["Date of Birth", dash(p.dob)], ["Gender", dash(p.gender)], ["Category", dash(p.category)],
    ["Mobile", dash(p.phone)], ["Email", dash(p.email)], ["Mentor", dash(p.mentor)],
  ];
  const address: [string, string][] = [
    ["Permanent Address", dash(p.permanentAddress)],
    ["Correspondence Address", dash(p.correspondenceAddress)],
    ["Father's Name", dash(p.fatherName)], ["Mother's Name", dash(p.motherName)],
    ["Parent / Guardian", dash(p.guardianName)], ["Guardian Contact", dash(p.guardianPhone)],
  ];
  const table = (rows: [string, string][]) => (
    <div className="table-wrap"><table><tbody>
      {rows.map(([k, v]) => <tr key={k}><td className="muted" style={{ width: 200 }}>{k}</td><td><strong>{v}</strong></td></tr>)}
    </tbody></table></div>
  );
  const initials = (p.name || p.uid || "?").split(/\s+/).map(w => w[0]).filter(Boolean).slice(0, 2).join("").toUpperCase();
  return (<>
    <PageHead title="My Profile" sub="Personal, program, address and guardian details" />
    <p style={{ margin: "0 0 16px" }}>
      <span className={`badge ${live ? "blue" : ""}`}>
        {live ? "Live data · students.cuchd.in" : "Not loaded — sign in"}
      </span>
      {live && (
        <span className="muted small" style={{ marginLeft: 8 }}>
          {p.fieldsFound} field{p.fieldsFound === 1 ? "" : "s"} read from your portal profile
        </span>
      )}
    </p>
    {p.error && <div className="error" role="alert" style={{ marginBottom: 16 }}>{p.error}</div>}
    <div className="card mb"><div className="profile-head">
      <span className="profile-photo" aria-label="Profile photo">{initials}</span>
      <div>
        <div style={{ fontSize: 22, fontWeight: 650, letterSpacing: "-.02em" }}>{dash(p.name)}</div>
        <div className="muted">{[p.uid, programLine].filter(Boolean).join(" · ") || "—"}</div>
        <div className="muted small">
          {[p.institute, p.semester ? `Semester ${p.semester}` : ""].filter(Boolean).join(" · ") || "—"}
        </div>
      </div>
    </div></div>
    <div className="grid c2">
      <div className="card"><h2>Personal &amp; Program</h2>{table(personal)}</div>
      <div className="card"><h2>Address &amp; Parent / Guardian</h2>{table(address)}</div>
    </div>
    <div className="card mt" style={{ maxWidth: 640 }}>
      <h2>Update Contact Details</h2>
      <p className="muted small" style={{ marginTop: 0 }}>
        Only contact details can be edited here; other corrections go through the Administration office.
        {live ? " Saving here keeps a local draft only — it is not sent to students.cuchd.in." : ""}
      </p>
      <PortalForm endpoint="/api/portal/my-profile/profile" submitLabel="Update"
        successText="Saved as a local draft — not sent to students.cuchd.in."
        fields={[
          { name: "mobile", label: "Mobile", type: "tel", required: !!p.phone, defaultValue: p.phone },
          { name: "email", label: "Email", type: "email", required: !!p.email, defaultValue: p.email },
          { name: "correspondenceAddress", label: "Correspondence Address", type: "textarea", defaultValue: p.correspondenceAddress },
        ]} />
    </div>
  </>);
}
