
"use client";
import { useEffect, useState } from "react";
import { PageHead } from "@/components/chrome";
export default function Settings() {
  const [me, setMe] = useState<any>(null);
  const [dark, setDark] = useState(false);
  useEffect(() => { setDark(document.documentElement.dataset.theme === "dark"); fetch("/api/auth/me").then(r => r.json()).then(setMe).catch(() => {}); }, []);
  function theme(next: string) { document.documentElement.dataset.theme = next; try { localStorage.setItem("cu-theme", next); } catch {} setDark(next === "dark"); }
  return (<><PageHead title="Settings" sub="Appearance and session" />
    <div className="grid c2">
      <div className="card"><h2>Appearance</h2><p className="muted">Choose how the portal looks on this device.</p>
        <div className="row"><button className={"btn" + (!dark ? " primary" : "")} onClick={() => theme("light")}>Light</button>
        <button className={"btn" + (dark ? " primary" : "")} onClick={() => theme("dark")}>Dark</button></div></div>
      <div className="card"><h2>Session</h2>
        {me ? <table><tbody>
          <tr><td className="muted">Signed in as</td><td><strong>{me.name}</strong> ({me.uid})</td></tr>
          <tr><td className="muted">Session expires</td><td><strong>{new Date(me.exp * 1000).toLocaleString()}</strong></td></tr>
          <tr><td className="muted">Persistence</td><td>30 days, auto-refreshed on use — you won't be logged out by itself.</td></tr>
        </tbody></table> : <p className="muted">Loading session…</p>}
      </div>
    </div></>);
}
