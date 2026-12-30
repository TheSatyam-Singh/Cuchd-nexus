
import crypto from "crypto";
import { cookies } from "next/headers";

const SECRET = process.env.SESSION_SECRET || "dev-only-change-me-in-production-please";
export const SESSION_COOKIE = "cu_session";
export const PENDING_COOKIE = "cu_pending_login";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

function b64url(input: Buffer | string) {
  return Buffer.from(input).toString("base64url");
}
function sign(payload: object): string {
  const body = b64url(JSON.stringify(payload));
  const sig = crypto.createHmac("sha256", SECRET).update(body).digest("base64url");
  return `${body}.${sig}`;
}
function verify<T>(token: string | undefined | null): T | null {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = crypto.createHmac("sha256", SECRET).update(body).digest("base64url");
  const a = Buffer.from(sig), b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString());
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload as T;
  } catch { return null; }
}

export type Session = { uid: string; name: string; iat: number; exp: number; mode?: "real"; upstream?: string };
export function createSessionToken(uid: string, name: string, extra: { mode?: "real"; upstream?: string } = {}) {
  const now = Math.floor(Date.now() / 1000);
  return sign({ uid, name, iat: now, exp: now + SESSION_MAX_AGE, ...extra });
}

/* Upstream (students.cuchd.in) session cookies are stored only as an
   AES-256-GCM encrypted blob inside the signed httpOnly session cookie.
   The portal password is never stored anywhere. */
const ENC_KEY = crypto.createHash("sha256").update(SECRET).digest();
export function encryptUpstream(jar: Record<string, string>): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", ENC_KEY, iv);
  const data = Buffer.concat([cipher.update(JSON.stringify(jar), "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), data].map(b => b.toString("base64url")).join(".");
}
export function decryptUpstream(blob?: string | null): Record<string, string> | null {
  if (!blob) return null;
  try {
    const [iv, tag, data] = blob.split(".").map(p => Buffer.from(p, "base64url"));
    const decipher = crypto.createDecipheriv("aes-256-gcm", ENC_KEY, iv);
    decipher.setAuthTag(tag);
    return JSON.parse(Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8"));
  } catch { return null; }
}
export function verifySessionToken(token?: string | null) { return verify<Session>(token); }

export async function getSession(): Promise<Session | null> {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}
export function sessionCookieOptions() {
  // Secure flag is opt-in via COOKIE_SECURE=true so the session also persists
  // on plain-http localhost; enable it behind HTTPS in production.
  return { httpOnly: true, sameSite: "lax" as const, secure: process.env.COOKIE_SECURE === "true", path: "/", maxAge: SESSION_MAX_AGE };
}

/* CU Nexus is real-only: the only login is UID + password + the original
   students.cuchd.in captcha, relayed for the user to type and forwarded
   once. No app-generated captcha, no demo entry. */
