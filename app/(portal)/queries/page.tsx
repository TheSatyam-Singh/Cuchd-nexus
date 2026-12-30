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
      <span className={`badge ${live ? "blue" : ""}`}>
        {live ? "Live data · students.cuchd.in" : "Not loaded — sign in"}
      </span>
      <span className="muted small" style={{ marginLeft: 8 }}>
        {q.queries.length} quer{q.queries.length === 1 ? "y" : "ies"}{q.queries.length ? ` · ${open} open` : ""}
      </span>
    </p>
    {q.error && <div className="error" role="alert" style={{ marginBottom: 16 }}>{q.error}</div>}
    <div className="grid c2">
      <div className="card"><h2>New Query</h2>
        <PortalForm endpoint="/api/portal/queries" submitLabel="Submit Query" fields={[
          { name: "category", label: "Category", type: "select", options: q.categories, required: true },
          { name: "type", label: "Type", type: "select", options: q.types, required: true },
          { name: "subject", label: "Subject", required: true },
          { name: "description", label: "Description", type: "textarea", required: true },
        ]} />
      </div>
      <div className="card"><h2>Your Query History</h2>
        <div className="table-wrap"><table>
          <thead><tr><th>Query No</th><th>Date</th><th>Subject</th><th>Category</th><th>Status</th><th>Forward To</th></tr></thead>
          <tbody>{q.queries.length ? q.queries.map((x, i) => (
            <tr key={`${x.queryNo}-${i}`}>
              <td>{x.queryNo || "—"}</td><td>{x.date || "—"}</td><td>{x.subject || "—"}</td>
              <td className="muted">{[x.category, x.type].filter(Boolean).join(" · ") || "—"}</td>
              <td>{x.status ? <span className="badge">{x.status}</span> : "—"}</td>
              <td>{x.forwardTo || "—"}</td>
            </tr>
          )) : (
            <tr><td colSpan={6} className="muted">
              No queries{live ? " found on your CU portal home page" : " to show"}.
            </td></tr>
          )}</tbody>
        </table></div>
        <p className="muted small mt">
          {live
            ? "Loaded live from your CU portal home page. Raising a new query still happens on students.cuchd.in — the form here saves a local draft only."
            : "No query history loaded — sign in to load your live queries."}
        </p>
      </div>
    </div>
  </>);
}
