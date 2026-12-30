import Link from "next/link";
import { PageHead } from "@/components/chrome";
export default function Srms() {
  return (<><PageHead title="Student Relation Management System" sub="Complaints and document requests" />
    <div className="grid c2">
      <Link href="/srms/complaint" className="card hover"><h2>Raise a Complaint</h2><p className="muted">Draft a complaint for SRMS.</p></Link>
      <Link href="/srms/request-document" className="card hover"><h2>Request Document</h2><p className="muted">Draft a document request.</p></Link>
    </div></>);
}
