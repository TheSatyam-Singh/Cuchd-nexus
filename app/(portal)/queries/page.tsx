import { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell } from "@/components/ui/table";
import { PageHead } from "@/components/chrome";
import { PortalForm } from "@/components/portal-form";
import { getPortalHome } from "@/lib/upstream";
import { queriesPayload } from "@/lib/data";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function QueriesPage() {
  const session = await getSession();
  // Real mode (local/private, account owner signed in): query history and
  // the New Query category/type options are parsed live from the
  // "My Question Or Queries" block on StudentHome.aspx. Real CU data only.
  // data. Read-only upstream — submitting here stays a local draft and is
  // never posted to students.cuchd.in.
  const empty = getPortalHome();
  const q = session
    ? await queriesPayload(session)
    : { queries: empty.queries, categories: empty.queryCategories, types: empty.queryTypes, submissionEnabled: false, source: "real" as const, error: "" };
  const live = q.source === "real" && !q.error;
  const open = q.queries.filter(x => !/resolved|closed|completed/i.test(x.status)).length;
  return (<>
    <PageHead title="My Question Or Queries" sub="Raise a new query or track your query history." />
    <p style={{ margin: "0 0 16px" }}>
      <span className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold bg-secondary text-secondary-foreground ${live ? "" : ""}}`}>
        {live ? "Live data · students.cuchd.in" : "Not loaded — sign in"}
      </span>
      <span className="text-muted-foreground text-sm" style={{ marginLeft: 8 }}>
        {q.queries.length} quer{q.queries.length === 1 ? "y" : "ies"}{q.queries.length ? ` · ${open} open` : ""}
      </span>
    </p>
    {q.error && <div className="mb-4 rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive" role="alert" style={{ marginBottom: 16 }}>{q.error}</div>}
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="rounded-xl border bg-card text-card-foreground shadow p-6"><h2 className="text-lg font-semibold tracking-tight">New Query</h2>
        <PortalForm endpoint="/api/portal/queries" submitLabel="Submit Query" fields={[
          { name: "category", label: "Category", type: "select", options: q.categories, required: true },
          { name: "type", label: "Type", type: "select", options: q.types, required: true },
          { name: "subject", label: "Subject", required: true },
          { name: "description", label: "Description", type: "textarea", required: true },
        ]} />
      </div>
      <div className="rounded-xl border bg-card text-card-foreground shadow p-6"><h2 className="text-lg font-semibold tracking-tight">Your Query History</h2>
        <div className="relative w-full overflow-x-auto"><Table>
          <TableHeader><TableRow><TableHead>Query No</TableHead><TableHead>Date</TableHead><TableHead>Subject</TableHead><TableHead>Category</TableHead><TableHead>Status</TableHead><TableHead>Forward To</TableHead></TableRow></TableHeader>
          <TableBody>{q.queries.length ? q.queries.map((x, i) => (
            <TableRow key={`${x.queryNo}-${i}`}>
              <TableCell>{x.queryNo || "—"}</TableCell><TableCell>{x.date || "—"}</TableCell><TableCell>{x.subject || "—"}</TableCell>
              <TableCell className="text-muted-foreground">{[x.category, x.type].filter(Boolean).join(" · ") || "—"}</TableCell>
              <TableCell>{x.status ? <span className="inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold bg-secondary text-secondary-foreground">{x.status}</span> : "—"}</TableCell>
              <TableCell>{x.forwardTo || "—"}</TableCell>
            </TableRow>
          )) : (
            <TableRow><TableCell colSpan={6} className="text-muted-foreground">
              No queries{live ? " found on your CU portal home page" : " to show"}.
            </TableCell></TableRow>
          )}</TableBody>
        </Table></div>
        <p className="text-muted-foreground text-sm mt-4">
          {live
            ? "Loaded live from your CU portal home page. Raising a new query still happens on students.cuchd.in — the form here saves a local draft only."
            : "No query history loaded — sign in to load your live queries."}
        </p>
      </div>
    </div>
  </>);
}
