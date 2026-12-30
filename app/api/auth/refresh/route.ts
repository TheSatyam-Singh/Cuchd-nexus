
import { cookies } from "next/headers";
import { createSessionToken, SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth";
import { requireSession, json } from "@/lib/api";
export const dynamic = "force-dynamic";
// Sliding refresh: any valid session is re-issued for another 30 days, so an
// actively used login never logs itself out.
export async function POST() {
  const { session, error } = await requireSession();
  if (error) return error;
  const store = await cookies();
  store.set(SESSION_COOKIE, createSessionToken(session!.uid, session!.name, { mode: session!.mode, upstream: session!.upstream }), sessionCookieOptions());
  return json({ ok: true, uid: session!.uid });
}
