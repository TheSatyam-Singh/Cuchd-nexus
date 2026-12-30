
import { requireSession, json } from "@/lib/api";
import { getPortalHome, leaveHistory } from "@/lib/upstream";
export const dynamic = "force-dynamic";
export async function GET() {
  const { error } = await requireSession();
  if (error) return error;
  const home = getPortalHome();
  return json({ queries: home.queries, categories: home.queryCategories, types: home.queryTypes, leave: leaveHistory });
}
export async function POST(req: Request) {
  const { error } = await requireSession();
  if (error) return error;
  const body = await req.json().catch(() => ({}));
  const reference = "DRAFT-PAY-" + Date.now().toString().slice(-6);
  return json({ ok: true, draft: true, reference, received: Object.keys(body), message: `Saved as local draft. Reference: ${reference}` });
}
