import Link from "next/link";
import { PageHead } from "@/components/chrome";
export default function Hostel() {
  return (<><PageHead title="Hostel" sub="Room, mess and leave — loaded live from students.cuchd.in after sign-in" />
    <div className="card"><h2>No hostel records loaded</h2>
    <p className="muted">Hostel details are parsed from the Hostel section of your CU portal account. Nothing is shown until it loads live — no placeholder room or mess data.</p>
    <p className="row wrap"><Link className="btn primary" href="/portal/hostel">Open Hostel section</Link>
    <Link className="btn" href="/leave">Leave applications</Link></p></div></>);
}
