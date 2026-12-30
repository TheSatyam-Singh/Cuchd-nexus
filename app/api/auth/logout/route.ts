
import { cookies } from "next/headers";
import { SESSION_COOKIE, PENDING_COOKIE } from "@/lib/auth";
import { json } from "@/lib/api";
export async function POST() {
  const store = await cookies();
  store.set(SESSION_COOKIE, "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 });
  store.set(PENDING_COOKIE, "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 });
  return json({ ok: true });
}
