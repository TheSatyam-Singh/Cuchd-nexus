"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, Lock, RefreshCw, ShieldCheck, Triangle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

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
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-zinc-950 p-10 text-white lg:flex">
        <div className="bg-grid absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" aria-hidden />
        <div className="relative flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-white text-zinc-950"><Triangle className="h-4 w-4 fill-current" /></span>
          <span className="text-lg font-semibold tracking-tight">CU Nexus</span>
        </div>
        <div className="relative space-y-4">
          <h1 className="max-w-md text-4xl font-semibold leading-tight tracking-tight">
            Your Chandigarh University portal, rebuilt for speed.
          </h1>
          <p className="max-w-md text-zinc-400">
            Attendance, timetable, results, fees, mentor and notices — parsed live
            from students.cuchd.in (CUIMS) after your own login. No demo data, ever.
          </p>
          <ul className="space-y-2 text-sm text-zinc-300">
            {["Exact CUIMS sections, names and order", "Attendance predictor, Today view and CGPA analytics", "Your password is forwarded once to CU and never stored"].map(t => (
              <li key={t} className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-400" />{t}</li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-zinc-500">Runs local/private only — real CU login is never enabled on a public site.</p>
      </div>

      <div className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-[400px] animate-fade-up space-y-6">
          <div className="flex items-center gap-2 lg:hidden">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-foreground text-background"><Triangle className="h-4 w-4 fill-current" /></span>
            <span className="text-lg font-semibold tracking-tight">CU Nexus</span>
          </div>
          <div className="space-y-1.5">
            <h2 className="text-2xl font-semibold tracking-tight">Log in to CUIMS</h2>
            <p className="text-sm text-muted-foreground">
              Enter your User Id, then the password and the captcha students.cuchd.in itself asks for.
            </p>
          </div>

          {error && (
            <div ref={errorRef}>
              <Alert variant="destructive" role="alert"><AlertDescription>{error}</AlertDescription></Alert>
            </div>
          )}
          {notice && !error && (
            <Alert role="status" className="border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
              <AlertDescription>{notice}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={onSubmit} noValidate className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="uid">User Id</Label>
              <Input id="uid" autoFocus autoComplete="username" autoCapitalize="characters"
                placeholder="e.g. 24BCS10001" value={uid} className="uppercase"
                onChange={e => setUid(e.target.value.toUpperCase())}
                onBlur={e => setUid(e.target.value.trim().toUpperCase())} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input id="password" type={showPw ? "text" : "password"} autoComplete="current-password"
                  placeholder="Your students.cuchd.in password" value={password} className="pr-10"
                  onChange={e => setPassword(e.target.value)}
                  onKeyUp={e => setCaps(Boolean((e as any).getModifierState?.("CapsLock")))}
                  onKeyDown={e => setCaps(Boolean((e as any).getModifierState?.("CapsLock")))} />
                <Button type="button" variant="ghost" size="icon" className="absolute right-0.5 top-1/2 h-8 w-8 -translate-y-1/2"
                  aria-label={showPw ? "Hide password" : "Show password"} onClick={() => setShowPw(v => !v)}>
                  {showPw ? <EyeOff /> : <Eye />}
                </Button>
              </div>
              {caps && <p className="text-sm text-amber-600 dark:text-amber-400" role="status">Caps Lock is on</p>}
            </div>

            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="captcha">Captcha from students.cuchd.in</Label>
                {imageUrl && phase !== "loading-captcha" && (
                  <Button type="button" variant="ghost" size="sm" className="h-7 px-2 text-xs" disabled={busy} onClick={() => loadCaptcha(uid)}>
                    <RefreshCw /> Refresh
                  </Button>
                )}
              </div>
              <Card className="shadow-none">
                <CardContent className="flex min-h-[104px] items-center justify-center p-4" aria-live="polite">
                  {phase === "loading-captcha" && (
                    <div className="flex flex-col items-center gap-3">
                      <Skeleton className="h-14 w-48" />
                      <span className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Loader2 className="h-4 w-4 animate-spin" /> Loading captcha from students.cuchd.in…
                      </span>
                    </div>
                  )}
                  {phase !== "loading-captcha" && imageUrl && imgState !== "error" && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={imageUrl} alt="Captcha image generated by students.cuchd.in — type the characters shown"
                      className="max-h-20 rounded-md border bg-white p-1"
                      onLoad={() => setImgState("ok")} onError={() => setImgState("error")} />
                  )}
                  {phase !== "loading-captcha" && (!imageUrl || imgState === "error") && (
                    <div className="flex flex-col items-center gap-3 text-center">
                      <p className="text-sm text-muted-foreground">
                        {imgState === "error" ? "Captcha image failed to load." : "CU generates the captcha after the User Id step (NEXT)."}
                      </p>
                      <Button type="button" variant="outline" disabled={busy || phase === "blocked"} onClick={() => loadCaptcha(uid)}>
                        {imgState === "error" ? "Retry — load captcha" : "NEXT — load captcha from CU"}
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
              <Input id="captcha" ref={captchaRef} autoComplete="off" autoCapitalize="characters"
                placeholder="Type captcha" value={captcha} disabled={!imageUrl || busy}
                className="h-11 text-center text-lg font-semibold uppercase tracking-[0.3em]"
                onChange={e => setCaptcha(e.target.value)} />
              <p className="text-xs text-muted-foreground">
                Shown exactly as CU generates it, typed by you — never auto-solved or bypassed.
              </p>
            </div>

            <Button type="submit" className="w-full" size="lg" disabled={busy || phase === "blocked"}>
              {busy && <Loader2 className="animate-spin" />}
              {phase === "signing-in" ? "Signing in to CU…"
                : phase === "loading-captcha" ? "Loading captcha…"
                : phase === "captcha-ready" ? "LOGIN"
                : "NEXT"}
            </Button>
          </form>

          <Separator />
          <p className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            Flow mirrors CUIMS: User Id → NEXT → password + CU captcha → LOGIN → Landing Page → Student Home.
            Password forwarded once, never stored or logged; only the encrypted CU session is kept.
          </p>
        </div>
      </div>
    </div>
  );
}
