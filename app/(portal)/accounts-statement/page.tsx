import { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell } from "@/components/ui/table";
import Link from "next/link";
import { PageHead } from "@/components/chrome";
import { getFees } from "@/lib/upstream";
import { accountsPayload } from "@/lib/data";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";
const inr = (n: number) => "₹" + n.toLocaleString("en-IN");
export default async function AccountsStatement() {
  const session = await getSession();
  // Real mode (local/private): parsed live from frmAccountStudentDetails.aspx.
  const f = session
    ? await accountsPayload(session)
    : { ...(await getFees()), source: "real" as const, error: "" };
  const live = f.source === "real" && !f.error;
  const id = f.identity;
  const totals = f.statement.reduce((a, r) => ({ due: a.due + r.due, paid: a.paid + r.paid, balance: a.balance + r.balance }), { due: 0, paid: 0, balance: 0 });
  return (<>
    <PageHead title="Accounts Statement / Fee Payment" sub="Fee heads with due, paid and balance" />
    <p style={{ margin: "0 0 16px" }}>
      <span className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold bg-secondary text-secondary-foreground ${live ? "" : ""}}`}>
        {live ? "Live data · students.cuchd.in" : "Not loaded — sign in"}
      </span>
    </p>
    {f.error && <div className="mb-4 rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive" role="alert" style={{ marginBottom: 16 }}>{f.error}</div>}
    <div className="rounded-xl border bg-card text-card-foreground shadow p-6 mb-4">
      <div className="flex flex-wrap items-center gap-4">
        <span className="h-20 w-20 rounded-full border object-cover" aria-label="Profile photo">{id.name.split(" ").map(w => w[0]).slice(0, 2).join("")}</span>
        <div>
          <div style={{ fontSize: 20, fontWeight: 650, letterSpacing: "-.02em" }}>{id.name}</div>
          <div className="text-muted-foreground">UID {id.uid} · {id.program}</div>
          <div className="text-muted-foreground text-sm">Semester {id.semester} · Pending balance <strong>{inr(totals.balance)}</strong></div>
        </div>
        <div style={{ flex: 1 }} />
        <Link className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 h-9 px-4 py-2 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground !bg-primary !text-primary-foreground shadow hover:!bg-primary/90 border-transparent" href="/fee-payment">Pay Online</Link>
        <Link className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 h-9 px-4 py-2 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground" href="/fees">Accounts Receipt</Link>
      </div>
    </div>
    <div className="rounded-xl border bg-card text-card-foreground shadow p-6" style={{ padding: 8 }}>
      <div className="relative w-full overflow-x-auto"><Table>
        <TableHeader><TableRow><TableHead>Fee Head</TableHead><TableHead>Due</TableHead><TableHead>Paid</TableHead><TableHead>Balance</TableHead><TableHead>Action</TableHead></TableRow></TableHeader>
        <TableBody>
          {f.statement.map(r => (
            <TableRow key={r.feeHead}><TableCell><strong>{r.feeHead}</strong></TableCell><TableCell>{inr(r.due)}</TableCell><TableCell>{inr(r.paid)}</TableCell>
              <TableCell>{r.balance > 0 ? <span className="inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold bg-secondary text-secondary-foreground !bg-destructive/10 !text-destructive border-destructive/30">{inr(r.balance)}</span> : <span className="inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold bg-secondary text-secondary-foreground">Paid</span>}</TableCell>
              <TableCell>{r.balance > 0 ? <Link className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 h-9 px-4 py-2 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground" href="/fee-payment">Pay</Link> : <Link className="text-muted-foreground text-sm" href="/fees">Receipt</Link>}</TableCell></TableRow>
          ))}
          <TableRow><TableCell><strong>Total</strong></TableCell><TableCell><strong>{inr(totals.due)}</strong></TableCell><TableCell><strong>{inr(totals.paid)}</strong></TableCell><TableCell><strong>{inr(totals.balance)}</strong></TableCell><TableCell /></TableRow>
        </TableBody>
      </Table></div>
    </div>
    <p className="text-muted-foreground text-sm mt-4">{live ? "Loaded live from your CU portal accounts page. No payment is processed here." : "No statement loaded — sign in to load it live. No payment is processed here."}</p>
  </>);
}
