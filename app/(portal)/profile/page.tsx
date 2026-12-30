import { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell } from "@/components/ui/table";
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
    <div className="relative w-full overflow-x-auto"><Table><TableBody>
      {rows.map(([k, v]) => <TableRow key={k}><TableCell className="text-muted-foreground" style={{ width: 200 }}>{k}</TableCell><TableCell><strong>{v}</strong></TableCell></TableRow>)}
    </TableBody></Table></div>
  );
  const initials = (p.name || p.uid || "?").split(/\s+/).map(w => w[0]).filter(Boolean).slice(0, 2).join("").toUpperCase();
  return (<>
    <PageHead title="My Profile" sub="Personal, program, address and guardian details" />
    <p style={{ margin: "0 0 16px" }}>
      <span className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold bg-secondary text-secondary-foreground ${live ? "" : ""}}`}>
        {live ? "Live data · students.cuchd.in" : "Not loaded — sign in"}
      </span>
      {live && (
        <span className="text-muted-foreground text-sm" style={{ marginLeft: 8 }}>
          {p.fieldsFound} field{p.fieldsFound === 1 ? "" : "s"} read from your portal profile
        </span>
      )}
    </p>
    {p.error && <div className="mb-4 rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive" role="alert" style={{ marginBottom: 16 }}>{p.error}</div>}
    <div className="rounded-xl border bg-card text-card-foreground shadow p-6 mb-4"><div className="flex flex-wrap items-center gap-4">
      <span className="h-20 w-20 rounded-full border object-cover" aria-label="Profile photo">{initials}</span>
      <div>
        <div style={{ fontSize: 22, fontWeight: 650, letterSpacing: "-.02em" }}>{dash(p.name)}</div>
        <div className="text-muted-foreground">{[p.uid, programLine].filter(Boolean).join(" · ") || "—"}</div>
        <div className="text-muted-foreground text-sm">
          {[p.institute, p.semester ? `Semester ${p.semester}` : ""].filter(Boolean).join(" · ") || "—"}
        </div>
      </div>
    </div></div>
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="rounded-xl border bg-card text-card-foreground shadow p-6"><h2 className="text-lg font-semibold tracking-tight">Personal &amp; Program</h2>{table(personal)}</div>
      <div className="rounded-xl border bg-card text-card-foreground shadow p-6"><h2 className="text-lg font-semibold tracking-tight">Address &amp; Parent / Guardian</h2>{table(address)}</div>
    </div>
    <div className="rounded-xl border bg-card text-card-foreground shadow p-6 mt-4" style={{ maxWidth: 640 }}>
      <h2 className="text-lg font-semibold tracking-tight">Update Contact Details</h2>
      <p className="text-muted-foreground text-sm" style={{ marginTop: 0 }}>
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
