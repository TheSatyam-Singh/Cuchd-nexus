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
      <span className={`badge ${live ? "blue" : ""}`}>
        {live ? "Live data · students.cuchd.in" : "Not loaded — sign in"}
      </span>
    </p>
    {f.error && <div className="error" role="alert" style={{ marginBottom: 16 }}>{f.error}</div>}
    <div className="card mb">
      <div className="profile-head">
        <span className="profile-photo" aria-label="Profile photo">{id.name.split(" ").map(w => w[0]).slice(0, 2).join("")}</span>
        <div>
          <div style={{ fontSize: 20, fontWeight: 650, letterSpacing: "-.02em" }}>{id.name}</div>
          <div className="muted">UID {id.uid} · {id.program}</div>
          <div className="muted small">Semester {id.semester} · Pending balance <strong>{inr(totals.balance)}</strong></div>
        </div>
        <div style={{ flex: 1 }} />
        <Link className="btn primary" href="/fee-payment">Pay Online</Link>
        <Link className="btn" href="/fees">Accounts Receipt</Link>
      </div>
    </div>
    <div className="card" style={{ padding: 8 }}>
      <div className="table-wrap"><table>
        <thead><tr><th>Fee Head</th><th>Due</th><th>Paid</th><th>Balance</th><th>Action</th></tr></thead>
        <tbody>
          {f.statement.map(r => (
            <tr key={r.feeHead}><td><strong>{r.feeHead}</strong></td><td>{inr(r.due)}</td><td>{inr(r.paid)}</td>
              <td>{r.balance > 0 ? <span className="badge red">{inr(r.balance)}</span> : <span className="badge blue">Paid</span>}</td>
              <td>{r.balance > 0 ? <Link className="btn" href="/fee-payment">Pay</Link> : <Link className="muted small" href="/fees">Receipt</Link>}</td></tr>
          ))}
          <tr><td><strong>Total</strong></td><td><strong>{inr(totals.due)}</strong></td><td><strong>{inr(totals.paid)}</strong></td><td><strong>{inr(totals.balance)}</strong></td><td /></tr>
        </tbody>
      </table></div>
    </div>
    <p className="muted small mt">{live ? "Loaded live from your CU portal accounts page. No payment is processed here." : "No statement loaded — sign in to load it live. No payment is processed here."}</p>
  </>);
}
