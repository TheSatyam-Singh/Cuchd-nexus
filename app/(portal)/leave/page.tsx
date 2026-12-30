import { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell } from "@/components/ui/table";
import Link from "next/link";
import { PageHead } from "@/components/chrome";
import { leaveHistory } from "@/lib/upstream";
export default function LeavePage() {
  return (<>
    <PageHead title="View Leave" sub="Your leave applications and their status." />
    <p className="mb-4"><Link className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 h-9 px-4 py-2 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground !bg-primary !text-primary-foreground shadow hover:!bg-primary/90 border-transparent" href="/leave/apply">Apply Leave</Link></p>
    <div className="rounded-xl border bg-card text-card-foreground shadow p-6 relative w-full overflow-x-auto" style={{ padding: 6 }}><Table>
      <TableHeader><TableRow><TableHead>Leave ID</TableHead><TableHead>From</TableHead><TableHead>To</TableHead><TableHead>Type</TableHead><TableHead>Reason</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
      <TableBody>{leaveHistory.map(l => <TableRow key={l.id}><TableCell>{l.id}</TableCell><TableCell>{l.from}</TableCell><TableCell>{l.to}</TableCell><TableCell>{l.type}</TableCell><TableCell>{l.reason}</TableCell><TableCell><span className="inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold bg-secondary text-secondary-foreground">{l.status}</span></TableCell></TableRow>)}</TableBody>
    </Table></div>
  <div className="rounded-xl border bg-card text-card-foreground shadow p-6 mt-4"><p className="text-muted-foreground" style={{ margin: 0 }}>Leave history parsing is not wired yet — no applications are fabricated.</p></div></>);
}
