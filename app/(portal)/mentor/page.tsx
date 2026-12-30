import { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell } from "@/components/ui/table";
import { PageHead } from "@/components/chrome";
import { homePayload } from "@/lib/data";
import { getSession } from "@/lib/auth";
export const dynamic = "force-dynamic";
export default async function MentorPage() {
  const session = await getSession();
  const d = await homePayload(session);
  const m: any = d.mentor || {};
  const rows: [string, string][] = [["E.Code", m.eCode], ["Name", m.name], ["Designation", m.designation], ["Department", m.department], ["Contact No", m.contactNo], ["Email Id", m.email], ["Cabin", m.cabin], ["Office Hours", m.officeHours]];
  return (<>
    <PageHead title="Mentor Details" sub="Your academic mentor, parsed live from StudentHome.aspx." />
    {d.error && <div className="mb-4 rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive" role="alert">{d.error}</div>}
    <div className="rounded-xl border bg-card text-card-foreground shadow p-6" style={{ maxWidth: 640 }}>
      <div className="post-head"><span className="avatar">{(m.name || "?").replace("Dr. ", "").split(" ").map((x: string) => x[0]).slice(0, 2).join("") || "?"}</span>
      <div><div className="who">{m.name || "Not loaded"}</div><div className="when">{[m.designation, m.department].filter(Boolean).join(" · ") || "Sign in to load mentor details"}</div></div></div>
      <div className="relative w-full overflow-x-auto"><Table><TableBody>
        {rows.map(([k, v]) => <TableRow key={k}><TableCell className="text-muted-foreground" style={{ width: 160 }}>{k}</TableCell><TableCell style={{ fontWeight: 600 }}>{v || "—"}</TableCell></TableRow>)}
      </TableBody></Table></div>
    </div>
  </>);
}
