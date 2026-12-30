import { cookies } from "next/headers";
import { createSessionToken, encryptUpstream, SESSION_COOKIE, PENDING_COOKIE, sessionCookieOptions } from "@/lib/auth";
import { json } from "@/lib/api";
import { realModeBlocked, REAL_BLOCKED_ERROR, getPending, completeRealLogin, parseHome, LoginError } from "@/lib/upstream-real";
export const dynamic = "force-dynamic";

// Real CU login only. UID + password + the captcha value the user typed
// from the image students.cuchd.in itself generated. Password/captcha are
// forwarded once in the WebForms postback and discarded — never stored,
// logged or echoed. Only upstream session cookies are kept, encrypted.
export async function POST(req: Request) {
  if (realModeBlocked()) return json({ error: REAL_BLOCKED_ERROR, code: "BLOCKED_PUBLIC" }, 403);
  const body = await req.json().catch(() => ({}));
  const uid = String(body.uid || "").trim().toUpperCase();
  const password = String(body.password || "");
  const captcha = String(body.captcha || "").trim();
  if (!uid) return json({ error: "Enter your University UID.", code: "MISSING_UID" }, 400);
  if (!/^[A-Z0-9][A-Z0-9-]{4,19}$/.test(uid)) return json({ error: "That UID format looks wrong — check it and try again.", code: "INVALID_UID" }, 400);
  if (!password) return json({ error: "Enter your password.", code: "MISSING_PASSWORD" }, 400);
  if (!captcha) return json({ error: "Type the captcha shown in the image from students.cuchd.in.", code: "MISSING_CAPTCHA" }, 400);
  const store = await cookies();
  const pending = getPending(store.get(PENDING_COOKIE)?.value);
  if (!pending || pending.uid.toUpperCase() !== uid) {
    return json({ error: "Captcha expired. A fresh captcha from students.cuchd.in is being loaded — type it and sign in again.", code: "CAPTCHA_EXPIRED", needsFreshCaptcha: true }, 400);
  }
  try {
    const { jar, homeHtml } = await completeRealLogin(pending, password, captcha);
    store.set(PENDING_COOKIE, "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 });
    parseHome(homeHtml);
    store.set(SESSION_COOKIE, createSessionToken(uid, uid, { mode: "real", upstream: encryptUpstream(jar) }), sessionCookieOptions());
    return json({ ok: true, uid, mode: "real", source: "real" });
  } catch (e: any) {
    const code = e instanceof LoginError ? e.code : "UPSTREAM_ERROR";
    const status = code.startsWith("UPSTREAM") ? 502 : 401;
    return json({ error: e?.message || "Portal login failed. Load a fresh captcha and try again.", code, needsFreshCaptcha: true }, status);
  }
}
