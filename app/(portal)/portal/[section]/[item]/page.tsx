
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/chrome";
import { PortalForm } from "@/components/portal-form";
import { getPortalItem } from "@/lib/upstream";
export default async function ItemPage({ params }: { params: Promise<{ section: string; item: string }> }) {
  const { section, item } = await params;
  const d: any = getPortalItem(section, item);
  if (!d) notFound();
  return (<>
    <p className="small muted" style={{ margin: "0 0 8px" }}><Link href={`/portal/${d.sectionSlug}`}>{d.section}</Link> {"›"} {d.title}</p>
    <PageHead title={d.title} sub={d.description} />
    {d.kind === "form" && (
      <div className="card" style={{ maxWidth: 640 }}>
        <PortalForm fields={d.fields} endpoint={`/api/portal/${d.sectionSlug}/${d.slug}`} submitLabel={d.submitLabel || "Submit"} />
      </div>
    )}
    {(d.kind === "table" || d.kind === "resources") && (
      <div className="card table-wrap" style={{ padding: 6 }}>
        <table>
          <thead><tr>{d.columns.map((c: string) => <th key={c}>{c}</th>)}</tr></thead>
          <tbody>{d.rows.map((row: string[], i: number) => (
            <tr key={i}>{row.map((cell, j) => <td key={j}>{j === row.length - 1 && d.kind === "table" ? <span className="badge">{cell}</span> : cell}</td>)}</tr>
          ))}</tbody>
        </table>
      </div>
    )}
    {d.kind === "info" && <div className="card" style={{ maxWidth: 720 }}><p style={{ margin: 0 }}>{d.body}</p></div>}
  </>);
}
