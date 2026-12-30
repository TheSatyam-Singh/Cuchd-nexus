import { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell } from "@/components/ui/table";
import { PageHead } from "@/components/chrome";
import { getFees } from "@/lib/upstream";
import { accountsPayload } from "@/lib/data";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";
const inr = (n: number) => "₹" + n.toLocaleString("en-IN");

export default async function Fees() {
  const session = await getSession();
  // Real mode (local/private, account owner signed in): statement, dues and
  // receipts are parsed live from frmAccountStudentDetails.aspx. Real CU data only.
  // live CU data only.
  const f = session
    ? await accountsPayload(session)
    : { ...(await getFees()), source: "real" as const, error: "" };
  const live = f.source === "real" && !f.error;
  const last = f.receipts[0];
  return (<>
    <p className="text-sm text-muted-foreground" style={{ margin: "0 0 8px" }}>Accounts › Accounts Receipt</p>
    <PageHead title="Accounts Receipt" sub="Pending dues, payment history and fee receipts" />
    <p style={{ margin: "0 0 16px" }}>
      <span className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold bg-secondary text-secondary-foreground ${live ? "" : ""}}`}>
        {live ? "Live data · students.cuchd.in" : "Not loaded — sign in"}
      </span>
    </p>
    {f.error && <div className="mb-4 rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive" role="alert" style={{ marginBottom: 16 }}>{f.error}</div>}
    <div className="grid gap-4 md:grid-cols-3 mb-4">
      <div className="rounded-xl border bg-card text-card-foreground shadow p-6"><div className="text-sm font-medium text-muted-foreground">Total due</div><div className="mt-1 text-2xl font-bold tracking-tight tabular-nums">{inr(f.totalDue)}</div><p className="text-muted-foreground text-sm">{f.dues.length ? `${f.dues.length} pending fee head${f.dues.length === 1 ? "" : "s"}` : "No pending dues"}</p></div>
      <div className="rounded-xl border bg-card text-card-foreground shadow p-6"><div className="text-sm font-medium text-muted-foreground">Total paid</div><div className="mt-1 text-2xl font-bold tracking-tight tabular-nums">{inr(f.totalPaid)}</div><p className="text-muted-foreground text-sm">Across all fee heads on record</p></div>
      <div className="rounded-xl border bg-card text-card-foreground shadow p-6"><div className="text-sm font-medium text-muted-foreground">Last payment</div><div className="mt-1 text-2xl font-bold tracking-tight tabular-nums">{last ? inr(last.amount) : "—"}</div><p className="text-muted-foreground text-sm">{last ? `${last.label}${last.date ? ` · ${last.date}` : ""}` : "No receipts on record"}</p></div>
    </div>
    <div className="rounded-xl border bg-card text-card-foreground shadow p-6 mb-4" style={{ padding: 8 }}><h2 style={{ padding: "12px 12px 0" }}>Pending dues</h2>
      {f.dues.length ? (
        <div className="relative w-full overflow-x-auto"><Table><TableHeader><TableRow><TableHead>Fee</TableHead><TableHead>Amount</TableHead><TableHead>Due date</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
        <TableBody>{f.dues.map(d => <TableRow key={d.label}><TableCell><strong>{d.label}</strong></TableCell><TableCell>{inr(d.amount)}</TableCell><TableCell className="text-muted-foreground">{d.dueDate || "—"}</TableCell><TableCell><span className="inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold bg-secondary text-secondary-foreground !bg-destructive/10 !text-destructive border-destructive/30">{d.status}</span></TableCell></TableRow>)}</TableBody></Table></div>
      ) : <p className="text-muted-foreground" style={{ padding: "0 12px 12px" }}>No pending dues. 🎉</p>}
    </div>
    <div className="rounded-xl border bg-card text-card-foreground shadow p-6" style={{ padding: 8 }}><h2 style={{ padding: "12px 12px 0" }}>Receipts</h2>
      {f.receipts.length ? (
        <div className="relative w-full overflow-x-auto"><Table><TableHeader><TableRow><TableHead>Receipt</TableHead><TableHead>Fee</TableHead><TableHead>Amount</TableHead><TableHead>Date</TableHead><TableHead>Mode</TableHead></TableRow></TableHeader>
        <TableBody>{f.receipts.map((r, i) => <TableRow key={r.id || i}><TableCell className="text-muted-foreground">{r.id || "—"}</TableCell><TableCell><strong>{r.label}</strong></TableCell><TableCell>{inr(r.amount)}</TableCell><TableCell className="text-muted-foreground">{r.date || "—"}</TableCell><TableCell>{r.mode || "—"}</TableCell></TableRow>)}</TableBody></Table></div>
      ) : <p className="text-muted-foreground" style={{ padding: "0 12px 12px" }}>No receipts found{live ? " on the portal accounts page" : ""}.</p>}
    </div>
    <p className="text-muted-foreground text-sm mt-4">
      {live
        ? "Loaded live from your CU portal accounts page. Receipt downloads stay on students.cuchd.in."
        : "No receipts loaded — sign in to load your live receipts from students.cuchd.in."}
    </p>
  </>);
}
