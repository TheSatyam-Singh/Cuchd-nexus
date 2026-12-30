import { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell } from "@/components/ui/table";
import { PageHead } from "@/components/chrome";
import { PortalForm } from "@/components/portal-form";
import { getInternshipNoc } from "@/lib/upstream";
import { internshipNocPayload } from "@/lib/data";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function InternshipNocPage() {
  const session = await getSession();
  // Real mode (local/private, account owner signed in): prefill, dropdown
  // options and existing applications are parsed live from
  // frmStudentInternshipNOC.aspx. Real CU data only.
  // the form below never submits to the real portal.
  const data = session
    ? await internshipNocPayload(session)
    : { ...(await getInternshipNoc()), source: "real" as const, error: "" };
  const p = data.prefill;
  const typeOptions = data.options.internshipType.length ? data.options.internshipType : ["Social", "Research", "Industry", "Clinical"];
  const categoryOptions = data.options.internshipCategory.length ? data.options.internshipCategory : ["Academic Internship", "Industrial Internship"];
  const orgOptions = data.options.organisationType.length ? data.options.organisationType : ["Private Company", "Public Sector / PSU", "Startup", "NGO", "Research Institute", "Hospital / Clinical"];
  return (<>
    <p className="text-sm text-muted-foreground" style={{ margin: "0 0 8px" }}>Academics › Internship › Apply Internship NOC</p>
    <PageHead title="Apply Internship NOC" sub="No Objection Certificate application for your internship." />
    <p style={{ margin: "0 0 16px" }}>
      <span className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold bg-secondary text-secondary-foreground ${data.source === "real" && !data.error ? "" : ""}}`}>
        {data.source === "real" && !data.error ? "Live data · students.cuchd.in" : "Not loaded — sign in"}
      </span>
    </p>
    {data.error && <div className="mb-4 rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive" role="alert" style={{ marginBottom: 16 }}>{data.error}</div>}

    {data.applications.rows.length > 0 && (
      <div className="rounded-xl border bg-card text-card-foreground shadow p-6" style={{ marginBottom: 20, padding: 8 }}>
        <h3 style={{ margin: "12px 12px 4px" }}>Your Internship NOC applications</h3>
        <div className="relative w-full overflow-x-auto">
          <Table>
            <TableHeader><TableRow>{data.applications.headers.map((h, i) => <TableHead key={i}>{h}</TableHead>)}</TableRow></TableHeader>
            <TableBody>
              {data.applications.rows.map((row, i) => (
                <TableRow key={i}>{data.applications.headers.map((_, j) => <TableCell key={j}>{row[j] || "—"}</TableCell>)}</TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    )}

    <div className="rounded-xl border bg-card text-card-foreground shadow p-6" style={{ maxWidth: 680 }}>
      <PortalForm endpoint="/api/portal/internship-noc" submitLabel="Submit" fields={[
        { name: "name", label: "Name", defaultValue: p.name, readOnly: true },
        { name: "uid", label: "UID", defaultValue: p.uid, readOnly: true },
        { name: "institute", label: "Institute", defaultValue: p.institute, readOnly: true },
        { name: "department", label: "Department", defaultValue: p.department, readOnly: true },
        { name: "program", label: "Program", defaultValue: p.program, readOnly: true },
        { name: "phone", label: "Phone", type: "tel", defaultValue: p.phone, required: true },
        { name: "email", label: "Email", type: "email", defaultValue: p.email, readOnly: true },
        { name: "internshipType", label: "Internship Type", type: "radio", options: typeOptions, required: true },
        { name: "internshipCategory", label: "Academic / Industrial Internship", type: "select", options: categoryOptions, required: true },
        { name: "organisationType", label: "Organisation Type", type: "select", options: orgOptions, required: true },
        { name: "companyName", label: "Company Name", required: true },
        { name: "location", label: "Location / City", required: true },
        { name: "industryAddress", label: "Industry Address", type: "textarea", required: true },
        { name: "industryEmail", label: "Industry Email", type: "email", required: true },
        { name: "industryContactPerson", label: "Industry Contact Person", required: true },
        { name: "industryContactNo", label: "Industry Contact No.", type: "tel", required: true },
        { name: "startDate", label: "Start Date", type: "date", required: true },
        { name: "endDate", label: "End Date", type: "date", required: true },
        { name: "joiningLetter", label: "Joining Letter", type: "file", accept: ".pdf,.jpg,.jpeg,.png", hint: "PDF, JPG or PNG, maximum 200KB." },
      ]} />
    </div>
    <p className="text-muted-foreground text-sm mt-4">
      Prefill and application history load live from the portal in local real mode.
      Submitting here only saves a local draft — nothing is sent to students.cuchd.in.
    </p>
  </>);
}
