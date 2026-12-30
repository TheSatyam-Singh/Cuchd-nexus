
import { requireSession, json } from "@/lib/api";
import { getPortalSection } from "@/lib/upstream";
export const dynamic = "force-dynamic";
export async function GET(_req: Request, { params }: { params: Promise<{ section: string }> }) {
  const { session, error } = await requireSession();
  if (error) return error;
  const data = getPortalSection((await params).section);
  if (!data) return json({ error: "Section not found" }, 404);
  return json({ ...data, source: "real" });
}
