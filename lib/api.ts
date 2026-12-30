
import { NextResponse } from "next/server";
import { getSession } from "./auth";
export async function requireSession() {
  const session = await getSession();
  if (!session) return { session: null, error: NextResponse.json({ error: "Not signed in" }, { status: 401 }) };
  return { session, error: null };
}
export function json(data: unknown, status = 200) { return NextResponse.json(data, { status }); }
