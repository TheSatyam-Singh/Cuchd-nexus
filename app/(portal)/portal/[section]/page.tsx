
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/chrome";
import { getPortalSection } from "@/lib/upstream";
export default async function SectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const data = getPortalSection(section);
  if (!data) notFound();
  return (<>
    <PageHead title={data.title} sub={data.description} />
    <div className="grid c3">
      {data.items.map(it => (
        <Link key={it.slug} href={it.href} className="card hover">
          <div style={{ fontWeight: 650, letterSpacing: "-.01em" }}>{(it as any).group ? <span className="muted small">{(it as any).group} › </span> : null}{it.title}</div>
          <p className="muted" style={{ margin: "6px 0 0" }}>{it.description}</p>
          <p className="small" style={{ margin: "12px 0 0", fontWeight: 600 }}>Open →</p>
        </Link>
      ))}
    </div>
  </>);
}
