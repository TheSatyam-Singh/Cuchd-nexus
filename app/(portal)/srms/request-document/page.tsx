import { PageHead } from "@/components/chrome";
import { PortalForm } from "@/components/portal-form";
export default function RequestDocumentPage() {
  return (<>
    <p className="small muted" style={{ margin: "0 0 8px" }}>SRMS › Request Document</p>
    <PageHead title="Request Document" sub="Request official documents and certificates." />
    <div className="card" style={{ maxWidth: 640 }}>
      <PortalForm endpoint="/api/portal/srms/document-request" submitLabel="Request Document" fields={[
        { name: "document", label: "Document", type: "select", options: ["Bonafide Certificate", "Character Certificate", "Transcript", "Migration Certificate", "Provisional Certificate", "Fee Structure Letter"], required: true },
        { name: "purpose", label: "Purpose", type: "textarea", required: true },
        { name: "copies", label: "Number of Copies", type: "number", defaultValue: "1", required: true },
      ]} />
    </div>
  </>);
}
