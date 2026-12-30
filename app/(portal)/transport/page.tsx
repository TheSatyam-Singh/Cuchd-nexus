import Link from "next/link";
import { PageHead } from "@/components/chrome";
export default function Transport() {
  return (<><PageHead title="Transport" sub="Bus route and pass — loaded live from students.cuchd.in after sign-in" />
    <div className="rounded-xl border bg-card text-card-foreground shadow p-6"><h2 className="text-lg font-semibold tracking-tight">No transport records loaded</h2>
    <p className="text-muted-foreground">Route, pickup and pass status come from the Transport section of your CU portal account. Nothing is fabricated here.</p>
    <p><Link className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 h-9 px-4 py-2 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground !bg-primary !text-primary-foreground shadow hover:!bg-primary/90 border-transparent" href="/portal/transport">Open Transport section</Link></p></div></>);
}
