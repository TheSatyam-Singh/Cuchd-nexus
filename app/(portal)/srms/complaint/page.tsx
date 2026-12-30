import { PageHead } from "@/components/chrome";
import { PortalForm } from "@/components/portal-form";
export default function ComplaintPage() {
  return (<>
    <p className="text-sm text-muted-foreground" style={{ margin: "0 0 8px" }}>SRMS › Complaint</p>
    <PageHead title="Complaint" sub="Raise a complaint through the Student Relationship Management System." />
    <div className="rounded-xl border bg-card text-card-foreground shadow p-6" style={{ maxWidth: 640 }}>
      <PortalForm endpoint="/api/portal/srms/complaint" submitLabel="Submit Complaint" fields={[
        { name: "category", label: "Category", type: "select", options: ["Academics", "Hostel", "Transport", "Accounts", "Infrastructure", "Other"], required: true },
        { name: "subject", label: "Subject", required: true },
        { name: "description", label: "Description", type: "textarea", required: true },
      ]} />
    </div>
  </>);
}
