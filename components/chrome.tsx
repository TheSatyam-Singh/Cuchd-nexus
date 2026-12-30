"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  Bell, BookOpen, CalendarDays, ChevronRight, CircleHelp, Clock, CreditCard,
  GraduationCap, Home, IdCard, LayoutGrid, LogOut, Menu, Moon, Search,
  Settings, Sun, Target, Triangle, Trophy, User, Wallet,
} from "lucide-react";
import { PORTAL_SECTIONS, QUICK_LINKS, allPortalLinks, itemHref } from "@/lib/portal";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList,
} from "@/components/ui/command";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Progress as UiProgress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";

const OVERVIEW = [
  { href: "/dashboard", label: "Student Home", icon: Home },
  { href: "/today", label: "Today", icon: Clock },
  { href: "/notices", label: "Notifications", icon: Bell },
  { href: "/queries", label: "My Question Or Queries", icon: CircleHelp },
  { href: "/mentor", label: "Mentor Details", icon: GraduationCap },
];
const TOOLS = [
  { href: "/predictor", label: "Attendance Predictor", icon: Target },
  { href: "/cgpa", label: "Grades & CGPA", icon: Trophy },
  { href: "/manual", label: "Manual Mode", icon: LayoutGrid },
  { href: "/attendance", label: "My Attendance", icon: CalendarDays },
  { href: "/timetable", label: "My Time Table", icon: BookOpen },
  { href: "/results", label: "Result (Regular)", icon: GraduationCap },
  { href: "/fees", label: "Accounts Receipt", icon: Wallet },
];
const BOTTOM = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/today", label: "Today", icon: Clock },
  { href: "/predictor", label: "Predictor", icon: Target },
  { href: "/cgpa", label: "CGPA", icon: Trophy },
  { href: "/notices", label: "Notices", icon: Bell },
];
const ALL = allPortalLinks();

function useUid() {
  const [uid, setUid] = useState("");
  useEffect(() => {
    fetch("/api/auth/me").then(r => (r.ok ? r.json() : null)).then(d => { if (d?.uid) setUid(d.uid); }).catch(() => {});
  }, []);
  return uid;
}

function NavContent({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname();
  const uid = useUid();
  const activeSection = useMemo(() => {
    for (const sec of PORTAL_SECTIONS) {
      if (path === `/portal/${sec.slug}` || path.startsWith(`/portal/${sec.slug}/`)) return sec.slug;
      if (sec.items.some(it => itemHref(sec.slug, it) === path)) return sec.slug;
    }
    return null;
  }, [path]);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  useEffect(() => { if (activeSection) setOpen(o => ({ ...o, [activeSection]: true })); }, [activeSection]);

  const linkCls = (href: string) => cn(
    "flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
    path === href && "bg-sidebar-accent font-medium text-sidebar-accent-foreground",
  );
  const groupLabel = "px-2.5 pb-1 pt-5 text-xs font-medium text-muted-foreground";

  return (
    <div className="flex h-full flex-col">
      <ScrollArea className="flex-1 px-3 pb-6">
        <Link href="/profile" onClick={onNavigate} className={cn(linkCls("/profile"), "mt-3")}>
          <Avatar className="h-6 w-6"><AvatarFallback className="text-[10px] font-semibold">{(uid || "CU").slice(0, 2).toUpperCase()}</AvatarFallback></Avatar>
          <span className="truncate">{uid || "My Profile"}</span>
        </Link>
        <p className={groupLabel}>Overview</p>
        <nav className="space-y-0.5" aria-label="Overview">
          {OVERVIEW.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} onClick={onNavigate} className={linkCls(href)}><Icon className="h-4 w-4 shrink-0" />{label}</Link>
          ))}
        </nav>
        <p className={groupLabel}>Academics Tools</p>
        <nav className="space-y-0.5" aria-label="Academics tools">
          {TOOLS.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} onClick={onNavigate} className={linkCls(href)}><Icon className="h-4 w-4 shrink-0" />{label}</Link>
          ))}
        </nav>
        <p className={groupLabel}>CUIMS Sections</p>
        <nav className="space-y-0.5" aria-label="Portal sections">
          {PORTAL_SECTIONS.map(sec => {
            const isOpen = Boolean(open[sec.slug]);
            return (
              <div key={sec.slug}>
                <button type="button" aria-expanded={isOpen}
                  onClick={() => setOpen(o => ({ ...o, [sec.slug]: !isOpen }))}
                  className={cn("flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-sm text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                    activeSection === sec.slug && "font-medium text-sidebar-accent-foreground")}>
                  <ChevronRight className={cn("h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform", isOpen && "rotate-90")} />
                  <span className="truncate">{sec.title}</span>
                </button>
                {isOpen && (
                  <div className="mb-1 ml-[22px] space-y-0.5 border-l pl-2">
                    <Link href={`/portal/${sec.slug}`} onClick={onNavigate} className={linkCls(`/portal/${sec.slug}`)}>All {sec.title}</Link>
                    {sec.items.map(it => {
                      const href = itemHref(sec.slug, it);
                      return (
                        <Link key={it.slug} href={href} onClick={onNavigate} className={linkCls(href)}>
                          <span className="truncate">{it.group ? <span className="text-muted-foreground">{it.group} › </span> : null}{it.title}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
        <p className={groupLabel}>Account</p>
        <nav className="space-y-0.5" aria-label="Account">
          <Link href="/student-id-card" onClick={onNavigate} className={linkCls("/student-id-card")}><IdCard className="h-4 w-4" />Student ID Card</Link>
          <Link href="/settings" onClick={onNavigate} className={linkCls("/settings")}><Settings className="h-4 w-4" />Settings</Link>
        </nav>
      </ScrollArea>
    </div>
  );
}

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-sidebar-border bg-sidebar lg:block" aria-label="Portal navigation">
      <div className="flex h-14 items-center gap-2 border-b border-sidebar-border px-4">
        <span className="flex h-7 w-7 items-center justify-center rounded-md bg-foreground text-background"><Triangle className="h-3.5 w-3.5 fill-current" /></span>
        <div className="leading-tight">
          <p className="text-sm font-semibold tracking-tight">CU Nexus</p>
          <p className="text-xs text-muted-foreground">students.cuchd.in</p>
        </div>
      </div>
      <div className="h-[calc(100%-3.5rem)]"><NavContent /></div>
    </aside>
  );
}

export function CommandPalette({ open, setOpen }: { open: boolean; setOpen: (v: boolean) => void }) {
  const router = useRouter();
  const groups = useMemo(() => {
    const map = new Map<string, typeof ALL>();
    for (const l of ALL) { if (!map.has(l.group)) map.set(l.group, []); map.get(l.group)!.push(l); }
    return [...map.entries()];
  }, []);
  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Search sections, pages, services…" />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        {groups.map(([group, links]) => (
          <CommandGroup key={group} heading={group}>
            {links.map(l => (
              <CommandItem key={group + l.href + l.label} value={`${l.label} ${group}`}
                onSelect={() => { setOpen(false); router.push(l.href); }}>
                {l.label}
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
      </CommandList>
    </CommandDialog>
  );
}

export function Topbar() {
  const router = useRouter();
  const path = usePathname();
  const uid = useUid();
  const [dark, setDark] = useState(false);
  const [palette, setPalette] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [notices, setNotices] = useState<any[]>([]);
  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
    fetch("/api/auth/refresh", { method: "POST" }).catch(() => {});
    fetch("/api/notices").then(r => (r.ok ? r.json() : null)).then(d => setNotices((d?.notices || []).slice(0, 5))).catch(() => {});
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette(p => !p); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => { setDrawer(false); }, [path]);

  function toggleTheme() {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    try { localStorage.setItem("cu-theme", next ? "dark" : "light"); } catch {}
    setDark(next);
  }
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    router.push("/login"); router.refresh();
  }

  return (
    <>
      <header className="sticky top-0 z-40 flex h-14 items-center gap-2 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 sm:px-6">
        <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu" onClick={() => setDrawer(true)}>
          <Menu className="h-5 w-5" />
        </Button>
        <Link href="/dashboard" className="flex items-center gap-2 lg:hidden" aria-label="CU Nexus home">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-foreground text-background"><Triangle className="h-3.5 w-3.5 fill-current" /></span>
          <span className="text-sm font-semibold tracking-tight">CU Nexus</span>
        </Link>
        <button type="button" onClick={() => setPalette(true)}
          className="ml-2 hidden h-9 w-full max-w-sm items-center gap-2 rounded-md border border-input bg-background px-3 text-sm text-muted-foreground shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground md:flex"
          aria-label="Search pages">
          <Search className="h-4 w-4" /> Search sections…
          <kbd className="pointer-events-none ml-auto inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">⌘K</kbd>
        </button>
        <div className="ml-auto flex items-center gap-1.5">
          <Badge variant="outline" className="hidden gap-1.5 font-normal sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Live CU data
          </Badge>
          <Button variant="ghost" size="icon" className="md:hidden" aria-label="Search" onClick={() => setPalette(true)}><Search className="h-5 w-5" /></Button>
          <Button variant="ghost" size="icon" aria-label="Toggle theme" onClick={toggleTheme}>
            {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="relative" aria-label="Notifications">
                <Bell className="h-5 w-5" />
                {notices.length > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-destructive" />}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
              <DropdownMenuLabel>Notifications</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {notices.length ? notices.map((n, i) => (
                <DropdownMenuItem key={n.id || i} asChild>
                  <Link href="/notices" className="flex flex-col items-start gap-0.5 py-2">
                    <span className="line-clamp-2 text-sm font-medium">{n.title}</span>
                    {n.date && <span className="text-xs text-muted-foreground">{n.date}</span>}
                  </Link>
                </DropdownMenuItem>
              )) : <DropdownMenuItem disabled>No notifications loaded</DropdownMenuItem>}
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild><Link href="/notices">View all notifications</Link></DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full" aria-label="Account menu">
                <Avatar className="h-8 w-8"><AvatarFallback className="text-xs font-semibold">{(uid || "CU").slice(0, 2).toUpperCase()}</AvatarFallback></Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="font-normal">
                <p className="text-sm font-medium leading-none">{uid || "Student"}</p>
                <p className="mt-1 text-xs leading-none text-muted-foreground">Chandigarh University</p>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild><Link href="/profile"><User className="mr-2 h-4 w-4" />My Profile</Link></DropdownMenuItem>
              <DropdownMenuItem asChild><Link href="/student-id-card"><IdCard className="mr-2 h-4 w-4" />Student ID Card</Link></DropdownMenuItem>
              <DropdownMenuItem asChild><Link href="/fee-payment"><CreditCard className="mr-2 h-4 w-4" />Accounts Statement / Fee Payment</Link></DropdownMenuItem>
              <DropdownMenuItem asChild><Link href="/settings"><Settings className="mr-2 h-4 w-4" />Settings</Link></DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={logout}><LogOut className="mr-2 h-4 w-4" />Log out</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <Sheet open={drawer} onOpenChange={setDrawer}>
        <SheetContent side="left" className="w-72 bg-sidebar p-0">
          <SheetHeader className="border-b border-sidebar-border px-4 py-3.5 text-left">
            <SheetTitle className="flex items-center gap-2 text-sm">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-foreground text-background"><Triangle className="h-3.5 w-3.5 fill-current" /></span>
              CU Nexus
            </SheetTitle>
          </SheetHeader>
          <div className="h-[calc(100%-3.5rem)]"><NavContent onNavigate={() => setDrawer(false)} /></div>
        </SheetContent>
      </Sheet>

      <CommandPalette open={palette} setOpen={setPalette} />

      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden" aria-label="Quick navigation">
        {BOTTOM.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href}
            className={cn("flex flex-col items-center gap-0.5 py-2 text-[11px] text-muted-foreground transition-colors hover:text-foreground",
              path === href && "font-medium text-foreground")}>
            <Icon className="h-5 w-5" />{label}
          </Link>
        ))}
      </nav>
    </>
  );
}

export function PageHead({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-6 animate-fade-up">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      {sub && <p className="mt-1 text-sm text-muted-foreground">{sub}</p>}
    </div>
  );
}

export function Progress({ value }: { value: number }) {
  const v = Math.max(0, Math.min(100, value || 0));
  return <UiProgress value={v} aria-label={`${v}%`}
    indicatorClassName={v < 75 ? "bg-destructive" : v < 85 ? "bg-amber-500" : "bg-emerald-500"} />;
}

export function ProgressRing({ value, size = 72 }: { value: number; size?: number }) {
  const v = Math.max(0, Math.min(100, value || 0));
  const r = (size - 8) / 2, c = 2 * Math.PI * r;
  const color = v < 75 ? "stroke-destructive" : v < 85 ? "stroke-amber-500" : "stroke-emerald-500";
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }} role="img" aria-label={`${v}%`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth="6" className="stroke-muted" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth="6" strokeLinecap="round"
          className={cn(color, "transition-all duration-700")} strokeDasharray={c} strokeDashoffset={c - (v / 100) * c} />
      </svg>
      <span className="absolute text-sm font-semibold tabular-nums">{v}%</span>
    </div>
  );
}

export function QuickLinks() {
  return (
    <section aria-label="Quick links" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
      {QUICK_LINKS.map(q => (
        <Link key={q.title} href={q.href} className="group">
          <Card className="h-full transition-colors group-hover:border-foreground/30">
            <CardHeader className="p-4 pb-2">
              <CardTitle className="flex items-center justify-between text-sm">{q.title}
                <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" /></CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0"><CardDescription>{q.desc}</CardDescription></CardContent>
          </Card>
        </Link>
      ))}
    </section>
  );
}

export function PortalFooter() {
  return (
    <footer className="mt-10 border-t pt-6 pb-20 lg:pb-6">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
        <span className="flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center rounded bg-foreground text-background"><Triangle className="h-2.5 w-2.5 fill-current" /></span>
          CU Nexus · live data from students.cuchd.in after your own login
        </span>
        <span className="ml-auto flex flex-wrap gap-x-5 gap-y-2">
          <Link className="transition-colors hover:text-foreground" href="/queries">Report a Bug</Link>
          <Link className="transition-colors hover:text-foreground" href="/notices">Important Links</Link>
          <Link className="transition-colors hover:text-foreground" href="/srms/complaint">Anti Ragging</Link>
          <Link className="transition-colors hover:text-foreground" href="/queries">Student Facilitation Helpline</Link>
        </span>
      </div>
    </footer>
  );
}

export function AnnouncementModal({ title, body }: { title: string; body: string }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!title) return;
    try { if (!sessionStorage.getItem("cu-announcement-dismissed")) setOpen(true); } catch { setOpen(true); }
  }, [title]);
  if (!title) return null;
  function dismiss() {
    try { sessionStorage.setItem("cu-announcement-dismissed", "1"); } catch {}
    setOpen(false);
  }
  return (
    <Dialog open={open} onOpenChange={v => { if (!v) dismiss(); }}>
      <DialogContent>
        <DialogHeader>
          <Badge variant="secondary" className="w-fit">Announcement</Badge>
          <DialogTitle className="pt-2">{title}</DialogTitle>
          {body && <DialogDescription>{body}</DialogDescription>}
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={dismiss}>Dismiss</Button>
          <Button asChild><Link href="/notices" onClick={dismiss}>View Notifications</Link></Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function EmptyState({ title, desc }: { title: string; desc?: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-12 text-center">
      <p className="text-sm font-medium">{title}</p>
      {desc && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{desc}</p>}
    </div>
  );
}

export function StatCard({ label, value, sub, href }: { label: string; value: React.ReactNode; sub?: string; href?: string }) {
  const inner = (
    <Card className={cn("h-full", href && "transition-colors hover:border-foreground/30")}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 p-5 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
      </CardHeader>
      <CardContent className="p-5 pt-0">
        <div className="text-2xl font-bold tracking-tight tabular-nums">{value}</div>
        {sub && <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">{sub}</p>}
      </CardContent>
    </Card>
  );
  return href ? <Link href={href} className="block h-full">{inner}</Link> : inner;
}

export { Separator, Skeleton };
