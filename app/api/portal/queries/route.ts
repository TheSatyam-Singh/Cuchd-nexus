import { requireSession, json } from "@/lib/api";
import { queriesData } from "@/lib/data";
export const dynamic = "force-dynamic";
/**
 * GET: query history + New Query category/type options. In real
 * (local/private) mode these are parsed live from the "My Question Or
 * Queries" block on students.cuchd.in/StudentHome.aspx using the signed-in
 * account owner's upstream session; live CU data only.
 * source: "real"; an expired portal session returns
 * 401 { code: "SESSION_EXPIRED" }.
 */
export async function GET() {
  const { session, error } = await requireSession();
  if (error) return error;
  return queriesData(session!);
}
/**
 * POST: local draft only. A new query is never submitted to
 * students.cuchd.in from here (submittedToPortal: false) — raise it on
 * the portal itself.
 */
export async function POST(req: Request) {
  const { error } = await requireSession();
  if (error) return error;
  const body = await req.json().catch(() => ({}));
  const reference = "DRAFT-Q-" + Date.now().toString().slice(-6);
  return json({
    ok: true, draft: true, submittedToPortal: false, reference,
    received: Object.keys(body),
    message: `Saved as a local draft only — nothing was submitted to students.cuchd.in. Reference: ${reference}`,
  });
}
