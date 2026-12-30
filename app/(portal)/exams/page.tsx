
import { PageHead } from "@/components/chrome";
import { getExams } from "@/lib/upstream";
export default async function Exams() {
  const { exams } = await getExams();
  return (<><PageHead title="Exams" sub="End-semester datesheet · admit card after fee clearance" />
    <div className="card" style={{ padding: 8 }}>
      <table><thead><tr><th>Date</th><th>Subject</th><th>Time</th><th>Venue</th><th>Type</th></tr></thead>
      <tbody>{exams.map(e => <tr key={e.code}><td><strong>{e.date}</strong></td><td><strong>{e.subject}</strong><br /><span className="muted small">{e.code}</span></td><td>{e.time}</td><td className="muted">{e.venue}</td><td><span className="badge">{e.type}</span></td></tr>)}</tbody></table>
    </div><div className="card mt"><p className="muted" style={{ margin: 0 }}>Exam datesheet parsing from the Examination section is not wired yet — no dates are fabricated.</p></div></>);
}
