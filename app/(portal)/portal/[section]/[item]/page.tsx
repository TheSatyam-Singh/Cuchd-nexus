import Link from "next/link";
import { notFound } from "next/navigation";
import { EmptyState, PageHead } from "@/components/chrome";
import { PortalForm } from "@/components/portal-form";
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { getPortalItem } from "@/lib/upstream";

export default async function ItemPage({ params }: { params: Promise<{ section: string; item: string }> }) {
  const { section, item } = await params;
  const d: any = getPortalItem(section, item);
  if (!d) notFound();
  return (
    <div className="animate-fade-up">
      <Breadcrumb className="mb-3">
        <BreadcrumbList>
          <BreadcrumbItem><BreadcrumbLink asChild><Link href="/dashboard">Student Home</Link></BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbLink asChild><Link href={`/portal/${d.sectionSlug}`}>{d.section}</Link></BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbPage>{d.title}</BreadcrumbPage></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <PageHead title={d.title} sub={d.description} />
      {d.kind === "form" && (
        <Card className="max-w-2xl"><CardContent className="p-6">
          <PortalForm fields={d.fields} endpoint={`/api/portal/${d.sectionSlug}/${d.slug}`} submitLabel={d.submitLabel || "Submit"} />
          {d.note && <p className="mt-3 text-xs text-muted-foreground">{d.note}</p>}
        </CardContent></Card>
      )}
      {(d.kind === "table" || d.kind === "resources") && (
        d.rows.length ? (
          <Card><CardContent className="p-2">
            <Table>
              <TableHeader><TableRow>{d.columns.map((c: string) => <TableHead key={c}>{c}</TableHead>)}</TableRow></TableHeader>
              <TableBody>{d.rows.map((row: string[], i: number) => (
                <TableRow key={i}>{row.map((cell, j) => (
                  <TableCell key={j}>{j === row.length - 1 && d.kind === "table" ? <Badge variant="secondary">{cell}</Badge> : cell}</TableCell>
                ))}</TableRow>
              ))}</TableBody>
            </Table>
          </CardContent></Card>
        ) : <EmptyState title="No records loaded" desc={d.note || "Live records are parsed from students.cuchd.in after sign-in."} />
      )}
      {d.kind === "info" && (
        <Card className="max-w-3xl"><CardContent className="p-6 text-sm leading-relaxed">{d.body}</CardContent></Card>
      )}
    </div>
  );
}
