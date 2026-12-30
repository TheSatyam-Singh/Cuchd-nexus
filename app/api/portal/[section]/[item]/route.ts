
import { requireSession, json } from "@/lib/api";
import { getPortalItem } from "@/lib/upstream";
export const dynamic = "force-dynamic";
export async function GET(_req: Request, { params }: { params: Promise<{ section: string; item: string }> }) {
  const { error } = await requireSession();
  if (error) return error;
  const { section, item } = await params;
  const data = getPortalItem(section, item);
  if (!data) return json({ error: "Item not found" }, 404);
  return json(data);
}
/** Local draft sink for portal forms. Validates presence of required
 *  fields and returns a draft reference. Nothing reaches the real portal. */
export async function POST(req: Request, { params }: { params: Promise<{ section: string; item: string }> }) {
  const { error } = await requireSession();
  if (error) return error;
  const { section, item } = await params;
  const data: any = getPortalItem(section, item);
  if (!data) return json({ error: "Item not found" }, 404);
  const body = await req.json().catch(() => ({}));
  if (data.kind === "form") {
    for (const f of data.fields || []) {
      if (f.required && !String(body[f.name] ?? "").trim()) return json({ error: `${f.label} is required.` }, 400);
    }
  }
  const reference = `DRAFT-${section.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-6)}`;
  return json({ ok: true, draft: true, reference, message: `Saved as local draft. Reference: ${reference}` });
}
