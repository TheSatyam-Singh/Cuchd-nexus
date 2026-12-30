import { requireSession } from "@/lib/api";
import { noticesData } from "@/lib/data";
export const dynamic = "force-dynamic";
export async function GET() {
  const { session, error } = await requireSession();
  if (error) return error;
  return noticesData(session!);
}
