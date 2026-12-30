import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { PageHead } from "@/components/chrome";
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getPortalSection } from "@/lib/upstream";

export default async function SectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const data = getPortalSection(section);
  if (!data) notFound();
  return (
    <div className="animate-fade-up">
      <Breadcrumb className="mb-3">
        <BreadcrumbList>
          <BreadcrumbItem><BreadcrumbLink asChild><Link href="/dashboard">Student Home</Link></BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbPage>{data.title}</BreadcrumbPage></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <PageHead title={data.title} sub={data.description} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {data.items.map(it => (
          <Link key={it.slug} href={it.href} className="group block h-full">
            <Card className="h-full transition-colors group-hover:border-foreground/30">
              <CardHeader className="p-5 pb-2">
                <CardTitle className="flex items-start justify-between gap-2 text-base">
                  <span>{(it as any).group ? <span className="font-normal text-muted-foreground">{(it as any).group} › </span> : null}{it.title}</span>
                  <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5 pt-0"><CardDescription>{it.description}</CardDescription></CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
