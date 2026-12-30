import Link from "next/link";
import { PageHead } from "@/components/chrome";
import { leaveHistory } from "@/lib/upstream";
export default function LeavePage() {
  return (<>
    <PageHead title="View Leave" sub="Your leave applications and their status." />
    <p className="mb"><Link className="btn primary" href="/leave/apply">Apply Leave</Link></p>
    <div className="card table-wrap" style={{ padding: 6 }}><table>
      <thead><tr><th>Leave ID</th><th>From</th><th>To</th><th>Type</th><th>Reason</th><th>Status</th></tr></thead>
      <tbody>{leaveHistory.map(l => <tr key={l.id}><td>{l.id}</td><td>{l.from}</td><td>{l.to}</td><td>{l.type}</td><td>{l.reason}</td><td><span className="badge">{l.status}</span></td></tr>)}</tbody>
    </table></div>
  <div className="card mt"><p className="muted" style={{ margin: 0 }}>Leave history parsing is not wired yet — no applications are fabricated.</p></div></>);
}
