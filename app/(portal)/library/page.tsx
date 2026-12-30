import { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell } from "@/components/ui/table";

import { PageHead } from "@/components/chrome";
import { getLibrary } from "@/lib/upstream";
export default async function Library() {
  const l = await getLibrary();
  return (<><PageHead title="Library" sub="Issued books, due dates and fines" />
    <div className="rounded-xl border bg-card text-card-foreground shadow p-6 mb-4" style={{ padding: 8 }}><h2 style={{ padding: "12px 12px 0" }}>Currently issued</h2>
      <Table><TableHeader><TableRow><TableHead>Book</TableHead><TableHead>Issued</TableHead><TableHead>Due</TableHead><TableHead>Fine</TableHead></TableRow></TableHeader>
      <TableBody>{l.issued.map(b => <TableRow key={b.title}><TableCell><strong>{b.title}</strong><br /><span className="text-muted-foreground text-sm">{b.author}</span></TableCell><TableCell className="text-muted-foreground">{b.issued}</TableCell><TableCell><strong>{b.due}</strong></TableCell><TableCell>{b.fine ? `₹${b.fine}` : <span className="inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold bg-secondary text-secondary-foreground">No fine</span>}</TableCell></TableRow>)}</TableBody></Table></div>
    <div className="rounded-xl border bg-card text-card-foreground shadow p-6" style={{ padding: 8 }}><h2 style={{ padding: "12px 12px 0" }}>History</h2>
      <Table><TableHeader><TableRow><TableHead>Book</TableHead><TableHead>Returned</TableHead><TableHead>Fine</TableHead></TableRow></TableHeader>
      <TableBody>{l.history.map(b => <TableRow key={b.title}><TableCell><strong>{b.title}</strong><br /><span className="text-muted-foreground text-sm">{b.author}</span></TableCell><TableCell className="text-muted-foreground">{b.returned}</TableCell><TableCell>₹{b.fine}</TableCell></TableRow>)}</TableBody></Table></div>
  <div className="rounded-xl border bg-card text-card-foreground shadow p-6 mt-4"><p className="text-muted-foreground" style={{ margin: 0 }}>Library issued-book parsing is not wired yet — no books or fines are fabricated.</p></div></>);
}
