"use client";
import { useEffect, useState } from "react";

/** Offline payload cache: last successful API payloads live in
 * localStorage under cu-cache:<key> as { at, data }. Pages fetch
 * through fetchCached so they keep working (with a banner) offline. */
export type Cached<T> = { data: T; stale: boolean; at: number | null };

export async function fetchCached<T>(key: string, url: string): Promise<Cached<T>> {
  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error(String(res.status));
    const data = await res.json();
    const at = Date.now();
    try { localStorage.setItem(`cu-cache:${key}`, JSON.stringify({ at, data })); } catch {}
    return { data, stale: false, at };
  } catch (e) {
    try {
      const raw = localStorage.getItem(`cu-cache:${key}`);
      if (raw) { const { at, data } = JSON.parse(raw); return { data, stale: true, at }; }
    } catch {}
    throw e;
  }
}

export function cachePayload(key: string, data: unknown) {
  try { localStorage.setItem(`cu-cache:${key}`, JSON.stringify({ at: Date.now(), data })); } catch {}
}

export function OfflineBanner({ stale, at }: { stale?: boolean; at?: number | null }) {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    setOnline(navigator.onLine);
    const on = () => setOnline(true), off = () => setOnline(false);
    window.addEventListener("online", on); window.addEventListener("offline", off);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, []);
  if (online && !stale) return null;
  const when = at ? new Date(at).toLocaleString([], { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) : null;
  return (
    <div className="mb-4 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-300" role="status">
      Offline{when ? <> — showing last updated data from <strong>{when}</strong></> : " — showing cached data where available"}.
      Manual Mode keeps working fully offline.
    </div>
  );
}

/** Registers the app-shell service worker (public/sw.js). */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    // Warm the dashboard payload cache for offline use.
    fetch("/api/dashboard", { cache: "no-store" })
      .then(r => (r.ok ? r.json() : null))
      .then(d => { if (d) cachePayload("dashboard", d); })
      .catch(() => {});
  }, []);
  return null;
}
