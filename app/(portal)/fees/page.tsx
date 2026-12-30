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
    <p className="small muted" style={{ margin: "0 0 8px" }}>Accounts › Accounts Receipt</p>
    <PageHead title="Accounts Receipt" sub="Pending dues, payment history and fee receipts" />
    <p style={{ margin: "0 0 16px" }}>
      <span className={`badge ${live ? "blue" : ""}`}>
        {live ? "Live data · students.cuchd.in" : "Not loaded — sign in"}
      </span>
    </p>
    {f.error && <div className="error" role="alert" style={{ marginBottom: 16 }}>{f.error}</div>}
    <div className="grid c3 mb">
      <div className="card"><div className="stat-label">Total due</div><div className="stat-value">{inr(f.totalDue)}</div><p className="muted small">{f.dues.length ? `${f.dues.length} pending fee head${f.dues.length === 1 ? "" : "s"}` : "No pending dues"}</p></div>
      <div className="card"><div className="stat-label">Total paid</div><div className="stat-value">{inr(f.totalPaid)}</div><p className="muted small">Across all fee heads on record</p></div>
      <div className="card"><div className="stat-label">Last payment</div><div className="stat-value">{last ? inr(last.amount) : "—"}</div><p className="muted small">{last ? `${last.label}${last.date ? ` · ${last.date}` : ""}` : "No receipts on record"}</p></div>
    </div>
    <div className="card mb" style={{ padding: 8 }}><h2 style={{ padding: "12px 12px 0" }}>Pending dues</h2>
      {f.dues.length ? (
        <div className="table-wrap"><table><thead><tr><th>Fee</th><th>Amount</th><th>Due date</th><th>Status</th></tr></thead>
        <tbody>{f.dues.map(d => <tr key={d.label}><td><strong>{d.label}</strong></td><td>{inr(d.amount)}</td><td className="muted">{d.dueDate || "—"}</td><td><span className="badge red">{d.status}</span></td></tr>)}</tbody></table></div>
      ) : <p className="muted" style={{ padding: "0 12px 12px" }}>No pending dues. 🎉</p>}
    </div>
    <div className="card" style={{ padding: 8 }}><h2 style={{ padding: "12px 12px 0" }}>Receipts</h2>
      {f.receipts.length ? (
        <div className="table-wrap"><table><thead><tr><th>Receipt</th><th>Fee</th><th>Amount</th><th>Date</th><th>Mode</th></tr></thead>
        <tbody>{f.receipts.map((r, i) => <tr key={r.id || i}><td className="muted">{r.id || "—"}</td><td><strong>{r.label}</strong></td><td>{inr(r.amount)}</td><td className="muted">{r.date || "—"}</td><td>{r.mode || "—"}</td></tr>)}</tbody></table></div>
      ) : <p className="muted" style={{ padding: "0 12px 12px" }}>No receipts found{live ? " on the portal accounts page" : ""}.</p>}
    </div>
    <p className="muted small mt">
      {live
        ? "Loaded live from your CU portal accounts page. Receipt downloads stay on students.cuchd.in."
        : "No receipts loaded — sign in to load your live receipts from students.cuchd.in."}
    </p>
  </>);
}
