
import { PageHead } from "@/components/chrome";
import { getLibrary } from "@/lib/upstream";
export default async function Library() {
  const l = await getLibrary();
  return (<><PageHead title="Library" sub="Issued books, due dates and fines" />
    <div className="card mb" style={{ padding: 8 }}><h2 style={{ padding: "12px 12px 0" }}>Currently issued</h2>
      <table><thead><tr><th>Book</th><th>Issued</th><th>Due</th><th>Fine</th></tr></thead>
      <tbody>{l.issued.map(b => <tr key={b.title}><td><strong>{b.title}</strong><br /><span className="muted small">{b.author}</span></td><td className="muted">{b.issued}</td><td><strong>{b.due}</strong></td><td>{b.fine ? `₹${b.fine}` : <span className="badge blue">No fine</span>}</td></tr>)}</tbody></table></div>
    <div className="card" style={{ padding: 8 }}><h2 style={{ padding: "12px 12px 0" }}>History</h2>
      <table><thead><tr><th>Book</th><th>Returned</th><th>Fine</th></tr></thead>
      <tbody>{l.history.map(b => <tr key={b.title}><td><strong>{b.title}</strong><br /><span className="muted small">{b.author}</span></td><td className="muted">{b.returned}</td><td>₹{b.fine}</td></tr>)}</tbody></table></div>
  <div className="card mt"><p className="muted" style={{ margin: 0 }}>Library issued-book parsing is not wired yet — no books or fines are fabricated.</p></div></>);
}
