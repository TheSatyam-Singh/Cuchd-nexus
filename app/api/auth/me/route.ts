import { requireSession, json } from "@/lib/api";
export const dynamic = "force-dynamic";
export async function GET() {
  const { session, error } = await requireSession();
  if (error) return error;
  return json({ uid: session!.uid, name: session!.name, iat: session!.iat, exp: session!.exp, mode: "real", source: "real" });
}
