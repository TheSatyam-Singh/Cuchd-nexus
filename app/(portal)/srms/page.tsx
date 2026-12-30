import Link from "next/link";
import { PageHead } from "@/components/chrome";
export default function Srms() {
  return (<><PageHead title="Student Relation Management System" sub="Complaints and document requests" />
    <div className="grid gap-4 lg:grid-cols-2">
      <Link href="/srms/complaint" className="rounded-xl border bg-card text-card-foreground shadow p-6 transition-colors hover:border-foreground/30"><h2 className="text-lg font-semibold tracking-tight">Raise a Complaint</h2><p className="text-muted-foreground">Draft a complaint for SRMS.</p></Link>
      <Link href="/srms/request-document" className="rounded-xl border bg-card text-card-foreground shadow p-6 transition-colors hover:border-foreground/30"><h2 className="text-lg font-semibold tracking-tight">Request Document</h2><p className="text-muted-foreground">Draft a document request.</p></Link>
    </div></>);
}
