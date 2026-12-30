"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

/**
 * CU Nexus login — real CU account only, no demo, no app captcha.
 * Flow: UID -> "Load captcha" runs CU step 1 (User Id -> NEXT) on
 * students.cuchd.in and relays the exact captcha image CU generated.
 * User types password + captcha; both are forwarded once in the CU
 * WebForms postback and discarded. Refresh re-runs step 1 for a fresh
 * image. Wrong captcha/password/expired captcha auto-load a fresh
 * captcha and tell the user to retype.
 */
type Phase = "idle" | "loading-captcha" | "captcha-ready" | "signing-in" | "blocked";

export default function LoginPage() {
  const router = useRouter();
  const [uid, setUid] = useState("");
  const [password, setPassword] = useState("");
  const [captcha, setCaptcha] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imgState, setImgState] = useState<"none" | "loading" | "ok" | "error">("none");
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [caps, setCaps] = useState(false);
  const errorRef = useRef<HTMLDivElement>(null);
  const captchaRef = useRef<HTMLInputElement>(null);
  const busyRef = useRef(false);

  const showError = useCallback((msg: string) => {
    setError(msg);
    requestAnimationFrame(() => errorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }));
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("expired")) setNotice("Your CU portal session expired. Sign in again — a fresh captcha from students.cuchd.in will be shown.");
    fetch("/api/auth/captcha").then(r => r.json()).then(d => {
      if (d.mode === "blocked") { setPhase("blocked"); showError(d.error); }
    }).catch(() => {});
  }, [showError]);

  const loadCaptcha = useCallback(async (uidValue: string, quiet = false) => {
    const clean = uidValue.trim().toUpperCase();
    if (!clean) { showError("Enter your University UID first — CU generates the captcha after the User Id step."); return false; }
    if (!/^[A-Z0-9][A-Z0-9-]{4,19}$/.test(clean)) { showError("That UID format looks wrong — check it and try again."); return false; }
    if (busyRef.current) return false;
    busyRef.current = true;
    setPhase("loading-captcha"); setImgState("loading"); setCaptcha("");
    if (!quiet) { setError(""); setNotice(""); }
    try {
      const r = await fetch("/api/auth/captcha", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid: clean }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Could not load the captcha from students.cuchd.in. Tap Retry.");
      setImageUrl(d.imageUrl); setPhase("captcha-ready");
      setNotice("Captcha loaded from students.cuchd.in. Type it exactly as shown, enter your password, and sign in.");
      return true;
    } catch (e) {
      setPhase("idle"); setImgState("error");
      showError(e instanceof Error ? e.message : "Could not reach students.cuchd.in. Tap Retry.");
      return false;
    } finally { busyRef.current = false; }
  }, [showError]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busyRef.current || phase === "signing-in" || phase === "loading-captcha") return;
    const clean = uid.trim().toUpperCase();
    if (!clean) { showError("Enter your University UID."); return; }
    if (phase !== "captcha-ready" || !imageUrl) { await loadCaptcha(clean); return; }
    if (!password) { showError("Enter your password."); return; }
    if (!captcha.trim()) { showError("Type the captcha shown in the image from students.cuchd.in."); captchaRef.current?.focus(); return; }
    busyRef.current = true;
    setPhase("signing-in"); setError(""); setNotice("");
    try {
      const r = await fetch("/api/auth/login", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid: clean, password, captcha: captcha.trim() }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) {
        setPassword(""); setCaptcha("");
        showError(d.error || "Login failed. A fresh captcha is being loaded — type it and try again.");
        busyRef.current = false;
        if (d.needsFreshCaptcha !== false) await loadCaptcha(clean, true);
        captchaRef.current?.focus();
        return;
      }
      const next = new URLSearchParams(window.location.search).get("next");
      router.push(next && next.startsWith("/") ? next : "/dashboard");
      router.refresh();
    } catch {
      setPassword(""); setCaptcha(""); setPhase("idle");
      showError("Network error while signing in. Load a fresh captcha and try again.");
    } finally { busyRef.current = false; }
  }

  const busy = phase === "loading-captcha" || phase === "signing-in";
  return (
    <div className="login-wrap">
      <div className="login-hero">
        <span className="logo-mark" aria-hidden>N</span>
        <h1>CU Nexus</h1>
        <p>Your Chandigarh University portal, reimagined — attendance, timetable, results, fees and notices, live from students.cuchd.in.</p>
        <p className="muted small" style={{ marginTop: 14 }}>
          Sign in with your real CU account. The captcha is the original one
          students.cuchd.in itself asks for — shown here exactly as CU
          generates it, typed by you, never auto-solved. Your password is
          forwarded once to CU and never stored.
        </p>
      </div>
      <div className="login-card">
        {error && <div ref={errorRef} className="error" role="alert">{error}</div>}
        {notice && !error && <div className="success" role="status">{notice}</div>}
        <form onSubmit={onSubmit} noValidate>
          <div className="field">
            <label htmlFor="uid">University UID</label>
            <input id="uid" autoFocus autoComplete="username" autoCapitalize="characters"
              placeholder="e.g. 24BCS10001" value={uid}
              onChange={e => { setUid(e.target.value.toUpperCase()); }}
              onBlur={e => setUid(e.target.value.trim().toUpperCase())} />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <div className="pw-wrap">
              <input id="password" type={showPw ? "text" : "password"} autoComplete="current-password"
                placeholder="Your students.cuchd.in password" value={password}
                onChange={e => setPassword(e.target.value)}
                onKeyUp={e => setCaps(Boolean((e as any).getModifierState?.("CapsLock")))}
                onKeyDown={e => setCaps(Boolean((e as any).getModifierState?.("CapsLock")))} />
              <button type="button" className="pw-toggle" aria-label={showPw ? "Hide password" : "Show password"}
                onClick={() => setShowPw(s => !s)}>{showPw ? "🙈" : "👁"}</button>
            </div>
            {caps && <p className="muted small" role="status" style={{ margin: "6px 0 0" }}>⚠ Caps Lock is on</p>}
          </div>

          <div className="field">
            <label htmlFor="captcha">Captcha from students.cuchd.in</label>
            <div className="captcha-box" aria-live="polite">
              {phase === "loading-captcha" && (
                <div className="captcha-fallback"><div className="sk" style={{ width: "70%", height: 56 }} />
                  <span className="muted small">Loading captcha from students.cuchd.in…</span></div>
              )}
              {phase !== "loading-captcha" && imageUrl && imgState !== "error" && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={imageUrl} alt="Captcha image generated by students.cuchd.in — type the characters shown"
                  onLoad={() => setImgState("ok")} onError={() => setImgState("error")} />
              )}
              {phase !== "loading-captcha" && (!imageUrl || imgState === "error") && (
                <div className="captcha-fallback">
                  <span className="muted small">{imgState === "error"
                    ? "Captcha image failed to load."
                    : "Enter your UID, then load the captcha CU asks for."}</span>
                  <button type="button" className="btn" disabled={busy || phase === "blocked"}
                    onClick={() => loadCaptcha(uid)}>
                    {imgState === "error" ? "Retry — load captcha" : "Load captcha from CU"}
                  </button>
                </div>
              )}
            </div>
            {imageUrl && phase !== "loading-captcha" && (
              <div className="row spread" style={{ marginBottom: 10 }}>
                <span className="muted small">Hard to read? Get a fresh one.</span>
                <button type="button" className="btn" disabled={busy} onClick={() => loadCaptcha(uid)}>
                  ↻ Refresh captcha</button>
              </div>
            )}
            <input id="captcha" ref={captchaRef} className="captcha-input" autoComplete="off"
              autoCapitalize="characters" placeholder="Type captcha" value={captcha}
              onChange={e => setCaptcha(e.target.value)} disabled={!imageUrl || busy} />
          </div>

          <button className="btn primary" type="submit" disabled={busy || phase === "blocked"}>
            {phase === "signing-in" ? "Signing in to CU…"
              : phase === "loading-captcha" ? "Loading captcha…"
              : phase === "captcha-ready" ? "Log In"
              : "Load captcha & continue"}
          </button>
        </form>
        <p className="muted small" style={{ textAlign: "center", margin: "16px 0 0" }}>
          Runs local/private only — real CU login is never enabled on a public site.
        </p>
      </div>
    </div>
  );
}
