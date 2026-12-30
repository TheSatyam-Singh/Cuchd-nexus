
import { requireSession, json } from "@/lib/api";
import { getCourses } from "@/lib/upstream";
export const dynamic = "force-dynamic";
export async function GET() {
  const { session, error } = await requireSession();
  if (error) return error;
  return json(await getCourses());
}
