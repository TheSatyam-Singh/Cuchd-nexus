import { PageHead } from "@/components/chrome";
import { PortalForm } from "@/components/portal-form";
export default function ApplyLeavePage() {
  return (<>
    <PageHead title="Apply Leave" sub="Submit a leave application for approval." />
    <div className="rounded-xl border bg-card text-card-foreground shadow p-6" style={{ maxWidth: 640 }}>
      <PortalForm endpoint="/api/portal/leave" submitLabel="Apply Leave" fields={[
        { name: "type", label: "Leave Type", type: "select", options: ["Home Leave", "Medical Leave", "Personal Leave", "Duty Leave"], required: true },
        { name: "from", label: "From Date", type: "date", required: true },
        { name: "to", label: "To Date", type: "date", required: true },
        { name: "reason", label: "Reason", type: "textarea", required: true },
        { name: "contact", label: "Contact Number During Leave", type: "tel", required: true },
      ]} />
    </div>
  </>);
}
