import Link from "next/link";
import { PageHead } from "@/components/chrome";
export default function Transport() {
  return (<><PageHead title="Transport" sub="Bus route and pass — loaded live from students.cuchd.in after sign-in" />
    <div className="card"><h2>No transport records loaded</h2>
    <p className="muted">Route, pickup and pass status come from the Transport section of your CU portal account. Nothing is fabricated here.</p>
    <p><Link className="btn primary" href="/portal/transport">Open Transport section</Link></p></div></>);
}
