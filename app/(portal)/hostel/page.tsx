import Link from "next/link";
import { PageHead } from "@/components/chrome";
export default function Hostel() {
  return (<><PageHead title="Hostel" sub="Room, mess and leave — loaded live from students.cuchd.in after sign-in" />
    <div className="rounded-xl border bg-card text-card-foreground shadow p-6"><h2 className="text-lg font-semibold tracking-tight">No hostel records loaded</h2>
    <p className="text-muted-foreground">Hostel details are parsed from the Hostel section of your CU portal account. Nothing is shown until it loads live — no placeholder room or mess data.</p>
    <p className="flex items-center gap-3 flex-wrap"><Link className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 h-9 px-4 py-2 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground !bg-primary !text-primary-foreground shadow hover:!bg-primary/90 border-transparent" href="/portal/hostel">Open Hostel section</Link>
    <Link className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 h-9 px-4 py-2 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground" href="/leave">Leave applications</Link></p></div></>);
}
