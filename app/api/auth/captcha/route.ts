import { cookies } from "next/headers";
import { PENDING_COOKIE } from "@/lib/auth";
import { json } from "@/lib/api";
import { realModeBlocked, REAL_BLOCKED_ERROR, startRealLogin, LoginError } from "@/lib/upstream-real";
export const dynamic = "force-dynamic";

// CU Nexus login is real-only: UID + password + the original captcha that
// students.cuchd.in itself asks for. No app-generated captcha, no demo.
// GET tells the login page to collect the UID first (CU only generates its
// captcha after User Id -> NEXT). POST {uid} runs step 1 and relays the
// exact CU captcha image via /api/auth/captcha/image; calling POST again
// is the refresh (fresh step 1, fresh image). Never auto-solved.
export async function GET() {
  if (realModeBlocked()) return json({ mode: "blocked", error: REAL_BLOCKED_ERROR, code: "BLOCKED_PUBLIC" });
  return json({ mode: "real", needsUid: true, captchaRequired: true, prompt: "Enter your UID, then load the captcha from students.cuchd.in." });
}

export async function POST(req: Request) {
  if (realModeBlocked()) return json({ error: REAL_BLOCKED_ERROR, code: "BLOCKED_PUBLIC" }, 403);
  const body = await req.json().catch(() => ({}));
  const uid = String(body.uid || "").trim().toUpperCase();
  if (!uid) return json({ error: "Enter your UID first — CU generates the captcha after the User Id step.", code: "MISSING_UID" }, 400);
  if (!/^[A-Z0-9][A-Z0-9-]{4,19}$/.test(uid)) return json({ error: "That UID format looks wrong — check it and try again.", code: "INVALID_UID" }, 400);
  try {
    const pending = await startRealLogin(uid);
    const store = await cookies();
    store.set(PENDING_COOKIE, pending.id, { httpOnly: true, sameSite: "lax", secure: process.env.COOKIE_SECURE === "true", path: "/", maxAge: 300 });
    return json({
      mode: "real", captchaRequired: true,
      prompt: "Type the captcha shown by students.cuchd.in",
      imageUrl: `/api/auth/captcha/image?t=${pending.id.slice(0, 8)}&v=${Date.now()}`,
      expiresInSeconds: 300,
    });
  } catch (e: any) {
    const code = e instanceof LoginError ? e.code : "UPSTREAM_ERROR";
    return json({ error: e?.message || "Could not reach students.cuchd.in to load the captcha. Tap Retry.", code, retryable: true }, code === "UNKNOWN_UID" ? 400 : 502);
  }
}
