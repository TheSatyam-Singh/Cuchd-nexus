
import { requireSession, json } from "@/lib/api";
import { getPortalIndex } from "@/lib/upstream";
export const dynamic = "force-dynamic";
export async function GET() {
  const { session, error } = await requireSession();
  if (error) return error;
  return json({ ...getPortalIndex(), source: "real" });
}
