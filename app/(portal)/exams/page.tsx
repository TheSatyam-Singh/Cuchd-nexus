import { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell } from "@/components/ui/table";

import { PageHead } from "@/components/chrome";
import { getExams } from "@/lib/upstream";
export default async function Exams() {
  const { exams } = await getExams();
  return (<><PageHead title="Exams" sub="End-semester datesheet · admit card after fee clearance" />
    <div className="rounded-xl border bg-card text-card-foreground shadow p-6" style={{ padding: 8 }}>
      <Table><TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Subject</TableHead><TableHead>Time</TableHead><TableHead>Venue</TableHead><TableHead>Type</TableHead></TableRow></TableHeader>
      <TableBody>{exams.map(e => <TableRow key={e.code}><TableCell><strong>{e.date}</strong></TableCell><TableCell><strong>{e.subject}</strong><br /><span className="text-muted-foreground text-sm">{e.code}</span></TableCell><TableCell>{e.time}</TableCell><TableCell className="text-muted-foreground">{e.venue}</TableCell><TableCell><span className="inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold bg-secondary text-secondary-foreground">{e.type}</span></TableCell></TableRow>)}</TableBody></Table>
    </div><div className="rounded-xl border bg-card text-card-foreground shadow p-6 mt-4"><p className="text-muted-foreground" style={{ margin: 0 }}>Exam datesheet parsing from the Examination section is not wired yet — no dates are fabricated.</p></div></>);
}
