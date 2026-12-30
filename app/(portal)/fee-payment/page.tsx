import { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell } from "@/components/ui/table";
import Link from "next/link";
import { PageHead } from "@/components/chrome";
import { accountsPayload } from "@/lib/data";
import { getSession } from "@/lib/auth";
export const dynamic = "force-dynamic";
const inr = (n: number) => "₹" + Number(n || 0).toLocaleString("en-IN");
export default async function FeePaymentPage() {
  const session = await getSession();
  const f: any = session ? await accountsPayload(session) : { dues: [], totalDue: 0, error: "Sign in with your CU account to load live dues." };
  return (<>
    <PageHead title="Fee Payment" sub="Pending dues from your live accounts statement. Payment itself is completed on students.cuchd.in." />
    {f.error && <div className="mb-4 rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive" role="alert">{f.error}</div>}
    <div className="rounded-xl border bg-card text-card-foreground shadow p-6"><h2 className="text-lg font-semibold tracking-tight">Pending Dues</h2>
      {f.dues?.length ? <div className="relative w-full overflow-x-auto"><Table>
        <TableHeader><TableRow><TableHead>Fee</TableHead><TableHead>Amount</TableHead><TableHead>Due Date</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
        <TableBody>{f.dues.map((d: any) => <TableRow key={d.label}><TableCell>{d.label}</TableCell><TableCell>{inr(d.amount)}</TableCell><TableCell>{d.dueDate || "—"}</TableCell><TableCell><span className="inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold bg-secondary text-secondary-foreground !bg-destructive/10 !text-destructive border-destructive/30">{d.status || "Due"}</span></TableCell></TableRow>)}</TableBody>
      </Table></div> : <p className="text-muted-foreground">No pending dues loaded.</p>}
      <p style={{ fontWeight: 700 }}>Total due: {inr(f.totalDue)}</p>
      <p className="flex items-center gap-3 flex-wrap"><Link className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 h-9 px-4 py-2 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground !bg-primary !text-primary-foreground shadow hover:!bg-primary/90 border-transparent" href="/accounts-statement">Accounts Statement</Link>
      <Link className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 h-9 px-4 py-2 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground" href="/fees">Receipts</Link></p>
      <p className="text-muted-foreground text-sm">No payment is processed in CU Nexus — pay on the official portal so the receipt posts to your account.</p>
    </div>
  </>);
}
