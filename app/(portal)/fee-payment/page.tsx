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
    {f.error && <div className="error" role="alert">{f.error}</div>}
    <div className="card"><h2>Pending Dues</h2>
      {f.dues?.length ? <div className="table-wrap"><table>
        <thead><tr><th>Fee</th><th>Amount</th><th>Due Date</th><th>Status</th></tr></thead>
        <tbody>{f.dues.map((d: any) => <tr key={d.label}><td>{d.label}</td><td>{inr(d.amount)}</td><td>{d.dueDate || "—"}</td><td><span className="badge red">{d.status || "Due"}</span></td></tr>)}</tbody>
      </table></div> : <p className="muted">No pending dues loaded.</p>}
      <p style={{ fontWeight: 700 }}>Total due: {inr(f.totalDue)}</p>
      <p className="row wrap"><Link className="btn primary" href="/accounts-statement">Accounts Statement</Link>
      <Link className="btn" href="/fees">Receipts</Link></p>
      <p className="muted small">No payment is processed in CU Nexus — pay on the official portal so the receipt posts to your account.</p>
    </div>
  </>);
}
