"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { PORTAL_SECTIONS, QUICK_LINKS, allPortalLinks, itemHref } from "@/lib/portal";

/* CU Nexus chrome — original Facebook-inspired design language:
   fixed top navbar, left nav with circular icon chips, center feed,
   right rail, stories row, mobile bottom tab bar. No FB assets. */

const OVERVIEW: [string, string, string, string][] = [
  ["/dashboard", "Home Feed", "⌂", "blue"],
  ["/today", "Today", "◷", "green"],
  ["/notices", "Notifications", "🔔", "red"],
  ["/queries", "My Queries", "💬", "purple"],
  ["/mentor", "Mentor", "🎓", "teal"],
];
const TOOLS: [string, string, string, string][] = [
  ["/predictor", "Attendance Predictor", "◎", "green"],
  ["/cgpa", "Grades & CGPA", "✎", "amber"],
  ["/manual", "Manual Mode", "🗂", "pink"],
  ["/attendance", "My Attendance", "✓", "blue"],
  ["/timetable", "My Time Table", "▦", "teal"],
  ["/results", "Results", "🏆", "amber"],
  ["/fees", "Fees & Receipts", "₹", "green"],
];
const TABS: [string, string, string][] = [
  ["/dashboard", "⌂", "Home"], ["/today", "◷", "Today"],
  ["/predictor", "◎", "Predictor"], ["/cgpa", "✎", "CGPA"], ["/notices", "🔔", "Notices"],
];
const CHIP_COLORS = ["blue", "green", "red", "amber", "purple", "teal", "pink", "grey"];
const ALL = allPortalLinks();

export function Sidebar() {
  const path = usePathname();
  const [name, setName] = useState("");
  const activeSection = useMemo(() => {
    for (const sec of PORTAL_SECTIONS) {
      if (path === `/portal/${sec.slug}` || path.startsWith(`/portal/${sec.slug}/`)) return sec.slug;
      if (sec.items.some(it => itemHref(sec.slug, it) === path)) return sec.slug;
    }
    return null;
  }, [path]);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [drawer, setDrawer] = useState(false);
  useEffect(() => {
    const toggle = () => setDrawer(d => !d);
    const close = () => setDrawer(false);
    window.addEventListener("cu-toggle-drawer", toggle);
    window.addEventListener("cu-close-drawer", close);
    fetch("/api/auth/me").then(r => r.ok ? r.json() : null).then(d => { if (d?.uid) setName(d.uid); }).catch(() => {});
    return () => { window.removeEventListener("cu-toggle-drawer", toggle); window.removeEventListener("cu-close-drawer", close); };
  }, []);
  useEffect(() => { setDrawer(false); }, [path]);
  useEffect(() => { if (activeSection) setOpen(o => ({ ...o, [activeSection]: true })); }, [activeSection]);
  const navLink = ([href, label, icon, color]: [string, string, string, string]) => (
    <Link key={href} href={href} className={path === href ? "active" : ""}>
      <span className={`chip ${color}`} aria-hidden>{icon}</span>{label}
    </Link>
  );
  return (<>
    {drawer && <button type="button" className="drawer-overlay" aria-label="Close menu" onClick={() => setDrawer(false)} />}
    <aside className={`sidebar${drawer ? " open" : ""}`} aria-label="Portal navigation">
      <nav className="nav">
        <Link href="/profile" className={path === "/profile" ? "active" : ""}>
          <span className="avatar" aria-hidden>{(name || "CU").slice(0, 2).toUpperCase()}</span>
          {name || "My Profile"}
        </Link>
        {OVERVIEW.map(navLink)}
        <div className="nav-label">Academics Tools</div>
        {TOOLS.map(navLink)}
        <div className="nav-label">Portal Sections</div>
        {PORTAL_SECTIONS.map((sec, i) => {
          const isOpen = Boolean(open[sec.slug]);
          return (
            <div key={sec.slug} className="nav-group">
              <button type="button" className={`nav-group-head${activeSection === sec.slug ? " active" : ""}`}
                aria-expanded={isOpen} onClick={() => setOpen(o => ({ ...o, [sec.slug]: !isOpen }))}>
                <span className={`chip ${CHIP_COLORS[i % CHIP_COLORS.length]}`} aria-hidden>{sec.title[0]}</span>
                <span>{sec.title}</span><span className="nav-chev" aria-hidden>{isOpen ? "▾" : "▸"}</span>
              </button>
              {isOpen && (
                <div className="nav-sub">
                  <Link href={`/portal/${sec.slug}`} className={path === `/portal/${sec.slug}` ? "active" : ""}>All {sec.title}</Link>
                  {sec.items.map(it => {
                    const href = itemHref(sec.slug, it);
                    return <Link key={it.slug} href={href} className={path === href ? "active" : ""}>
                      {it.group ? <span><span className="muted small">{it.group} › </span>{it.title}</span> : it.title}
                    </Link>;
                  })}
                </div>
              )}
            </div>
          );
        })}
        <div className="nav-label">Account</div>
        <Link href="/student-id-card" className={path === "/student-id-card" ? "active" : ""}>
          <span className="chip blue" aria-hidden>🪪</span>Student ID Card</Link>
        <Link href="/settings" className={path === "/settings" ? "active" : ""}>
          <span className="chip grey" aria-hidden>⚙</span>Settings</Link>
      </nav>
    </aside>
  </>);
}

export function Topbar() {
  const router = useRouter();
  const path = usePathname();
  const [q, setQ] = useState("");
  const [dark, setDark] = useState(false);
  const [uid, setUid] = useState("");
  useEffect(() => {
    setDark(document.documentElement.dataset.theme === "dark");
    fetch("/api/auth/me").then(r => r.ok ? r.json() : null).then(d => { if (d?.uid) setUid(d.uid); }).catch(() => {});
    fetch("/api/auth/refresh", { method: "POST" }).catch(() => {});
  }, []);
  const results = q ? ALL.filter(l => l.label.toLowerCase().includes(q.toLowerCase()) || l.group.toLowerCase().includes(q.toLowerCase())).slice(0, 10) : [];
  function toggleTheme() {
    const next = dark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("cu-theme", next); } catch {}
    setDark(!dark);
  }
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    router.push("/login"); router.refresh();
  }
  return (<>
    <header className="topbar">
      <button type="button" className="icon-circle hamburger" aria-label="Open menu"
        onClick={() => window.dispatchEvent(new Event("cu-toggle-drawer"))}>☰</button>
      <Link href="/dashboard" className="logo" aria-label="CU Nexus home">
        <span className="logo-mark" aria-hidden>N</span><span className="logo-word">CU Nexus</span>
      </Link>
      <div className="search">
        <input placeholder="Search CU Nexus" value={q} onChange={e => setQ(e.target.value)} aria-label="Search pages" />
        {results.length > 0 && (
          <div className="search-results">
            {results.map(l => <Link key={l.group + l.href + l.label} href={l.href} onClick={() => setQ("")}>
              {l.label} <span className="muted small">· {l.group}</span></Link>)}
          </div>
        )}
      </div>
      <nav className="center-tabs" aria-label="Primary">
        {TABS.map(([href, icon, label]) => (
          <Link key={href} href={href} title={label} aria-label={label}
            className={path === href ? "active" : ""}>{icon}</Link>
        ))}
      </nav>
      <div className="top-actions">
        <span className="badge blue" title="Data is fetched live from students.cuchd.in after your own login">● Live CU data</span>
        <button className="icon-circle" onClick={toggleTheme} aria-label="Toggle dark mode" title="Toggle theme">{dark ? "☀" : "☾"}</button>
        <Link href="/notices" className="icon-circle" aria-label="Notifications" title="Notifications">🔔</Link>
        <Link href="/profile" className="avatar" aria-label="My profile" title={uid || "My profile"}>
          {(uid || "CU").slice(0, 2).toUpperCase()}</Link>
        <button className="icon-circle" onClick={logout} aria-label="Log out" title="Log out">⏻</button>
      </div>
    </header>
    <nav className="bottom-nav" aria-label="Quick navigation">
      {TABS.map(([href, icon, label]) => (
        <Link key={href} href={href} className={path === href ? "active" : ""}>
          <span aria-hidden>{icon}</span>{label}</Link>
      ))}
      <button type="button" onClick={() => window.dispatchEvent(new Event("cu-toggle-drawer"))}>
        <span aria-hidden>☰</span>Menu</button>
    </nav>
  </>);
}

export function RightRail() {
  const [notices, setNotices] = useState<any[]>([]);
  const [state, setState] = useState<"loading" | "ok" | "error">("loading");
  useEffect(() => {
    fetch("/api/notices").then(async r => {
      if (!r.ok) throw new Error(String(r.status));
      const d = await r.json();
      setNotices((d.notices || []).slice(0, 4)); setState("ok");
    }).catch(() => setState("error"));
  }, []);
  return (
    <aside className="right-rail" aria-label="Shortcuts and notices">
      <h2 className="rail-title">Your shortcuts</h2>
      {TOOLS.slice(0, 5).map(([href, label, icon, color]) => (
        <Link key={href} href={href} className="rail-item">
          <span className={`chip ${color}`} aria-hidden>{icon}</span>{label}</Link>
      ))}
      <h2 className="rail-title" style={{ marginTop: 20 }}>Latest notices</h2>
      <div className="rail-card">
        {state === "loading" && <><div className="sk" style={{ height: 14, marginBottom: 10 }} /><div className="sk" style={{ height: 14, width: "70%" }} /></>}
        {state === "error" && <p className="muted small" style={{ margin: 0 }}>Sign in to load live notices from students.cuchd.in.</p>}
        {state === "ok" && (notices.length
          ? notices.map((n, i) => (
            <div key={n.id || i} className="notice-item">
              <strong>{n.title}</strong>
              {n.date && <div className="muted small">{n.date}</div>}
            </div>))
          : <p className="muted small" style={{ margin: 0 }}>No notifications on your portal home right now.</p>)}
        <p style={{ margin: "10px 0 0" }}><Link href="/notices" style={{ color: "var(--blue)", fontWeight: 700 }}>See all notifications</Link></p>
      </div>
      <h2 className="rail-title">Quick links</h2>
      {QUICK_LINKS.map(q => (
        <Link key={q.title} href={q.href} className="rail-item">
          <span className="chip blue" aria-hidden>↗</span>{q.title}</Link>
      ))}
    </aside>
  );
}

export function Stories() {
  const items: [string, string, string][] = [
    ["/today", "◷", "Today"], ["/predictor", "◎", "Predictor"], ["/attendance", "✓", "Attendance"],
    ["/timetable", "▦", "Timetable"], ["/results", "🏆", "Results"], ["/fees", "₹", "Fees"],
    ["/notices", "🔔", "Notices"], ["/manual", "🗂", "Manual"],
  ];
  return (
    <div className="stories" aria-label="Quick links">
      {items.map(([href, icon, label]) => (
        <Link key={href} href={href} className="story">
          <span className="ring"><span aria-hidden>{icon}</span></span>{label}
        </Link>
      ))}
    </div>
  );
}

export function PageHead({ title, sub }: { title: string; sub?: string }) {
  return <div className="mb"><h1>{title}</h1>{sub && <p className="muted" style={{ margin: 0 }}>{sub}</p>}</div>;
}
export function Progress({ value }: { value: number }) {
  const cls = value < 75 ? "progress low" : value < 85 ? "progress mid" : "progress";
  return <div className={cls}><div style={{ width: `${Math.min(100, value)}%` }} /></div>;
}
export function QuickLinks() {
  return (
    <section aria-label="Quick links">
      <div className="stories">
        {QUICK_LINKS.map(q => (
          <Link key={q.title} href={q.href} className="story">
            <span className="ring"><span aria-hidden>↗</span></span>{q.title}
          </Link>
        ))}
      </div>
    </section>
  );
}
export function PortalFooter() {
  return (
    <footer className="portal-footer">
      <span>CU Nexus · live data from students.cuchd.in after your own login</span>
      <span className="footer-links">
        <Link href="/queries">Report a Bug</Link>
        <Link href="/notices">Important Links</Link>
        <Link href="/srms/complaint">Anti Ragging</Link>
      </span>
    </footer>
  );
}
export function AnnouncementModal({ title, body }: { title: string; body: string }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    try { if (!sessionStorage.getItem("cu-announcement-dismissed")) setOpen(true); } catch { setOpen(true); }
  }, []);
  if (!open || !title) return null;
  function dismiss() {
    try { sessionStorage.setItem("cu-announcement-dismissed", "1"); } catch {}
    setOpen(false);
  }
  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-label="Announcement">
      <div className="modal-card">
        <div className="row spread"><span className="badge blue">Announcement</span>
          <button type="button" className="icon-circle" aria-label="Dismiss announcement" onClick={dismiss}>×</button></div>
        <h2 style={{ marginTop: 14 }}>{title}</h2>
        <p className="muted" style={{ margin: 0 }}>{body}</p>
        <div className="row wrap" style={{ marginTop: 18 }}>
          <Link className="btn primary" href="/notices" onClick={dismiss}>View Notifications</Link>
          <button type="button" className="btn" onClick={dismiss}>Dismiss</button>
        </div>
      </div>
    </div>
  );
}
