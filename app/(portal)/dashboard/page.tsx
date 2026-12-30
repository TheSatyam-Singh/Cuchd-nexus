import Link from "next/link";
import { ArrowRight, Bell, CalendarDays, GraduationCap, Wallet } from "lucide-react";
import { AnnouncementModal, EmptyState, PageHead, Progress, ProgressRing, QuickLinks, StatCard } from "@/components/chrome";
import { PortalForm } from "@/components/portal-form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { homePayload } from "@/lib/data";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";
const inr = (n: number) => "₹" + Number(n || 0).toLocaleString("en-IN");

export default async function Dashboard() {
  const session = await getSession();
  const d: any = await homePayload(session);
  const first = (d.profile?.name || session?.uid || "Student").split(" ")[0];
  return (
    <div className="animate-fade-up space-y-6">
      <AnnouncementModal title={d.notifications[0]?.title || ""} body={d.notifications[0]?.body || ""} />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <PageHead title={`Student Home`} sub={[`Hi, ${first}`, d.profile?.program, d.currentSemester ? `Semester ${d.currentSemester}` : "", session?.uid].filter(Boolean).join(" · ")} />
        <Badge variant="outline" className="mb-6 gap-1.5 font-normal">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Live from students.cuchd.in
        </Badge>
      </div>

      {d.error && (
        <Alert variant="destructive">
          <AlertTitle>Live data not loaded</AlertTitle>
          <AlertDescription className="flex flex-wrap items-center gap-3">
            {d.error}
            <Button asChild size="sm" variant="outline"><Link href="/login?expired=1">Sign in again</Link></Button>
          </AlertDescription>
        </Alert>
      )}

      {/* CUIMS home cards, exact names */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Portal summary">
        <StatCard label="Current CGPA" href="/grade-card"
          value={d.currentCgpa ? Number(d.currentCgpa).toFixed(2) : "—"} sub="Across all semesters" />
        <StatCard label="Current Semester" href="/courses"
          value={d.currentSemester || "—"} sub={session?.uid || ""} />
        <StatCard label="Pending Fee" href="/fee-payment"
          value={inr(d.pendingFee)} sub="Accounts Statement / Fee Payment" />
        <StatCard label="Notifications" href="/notices"
          value={d.notificationCount || 0} sub={d.notifications[0]?.title || "No new notifications"} />
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>My Course &amp; Attendance</CardTitle>
              <CardDescription>Subject-wise present, total, duty leave and eligible percentage.</CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm"><Link href="/attendance">My Attendance <ArrowRight /></Link></Button>
          </CardHeader>
          <CardContent>
            {d.courseAttendance.length ? (
              <Table>
                <TableHeader><TableRow>
                  <TableHead>Subject Code</TableHead><TableHead>Subject Name</TableHead>
                  <TableHead className="text-right">Present</TableHead><TableHead className="text-right">Total</TableHead>
                  <TableHead className="text-right">Duty Leave</TableHead><TableHead className="text-right">Eligible %</TableHead>
                  <TableHead className="w-32"><span className="sr-only">Attendance bar</span></TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {d.courseAttendance.map((s: any, i: number) => (
                    <TableRow key={`${s.subjectCode}-${i}`}>
                      <TableCell className="font-mono text-xs">{s.subjectCode}</TableCell>
                      <TableCell className="font-medium">{s.subjectName}</TableCell>
                      <TableCell className="text-right tabular-nums">{s.present}</TableCell>
                      <TableCell className="text-right tabular-nums">{s.total}</TableCell>
                      <TableCell className="text-right tabular-nums">{s.dutyLeave}</TableCell>
                      <TableCell className="text-right font-semibold tabular-nums">{s.eligiblePercent}%</TableCell>
                      <TableCell><Progress value={s.eligiblePercent} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : <EmptyState title="No attendance loaded" desc="Your live course attendance appears here after sign-in." />}
            <div className="mt-4 flex flex-wrap gap-2">
              <Button asChild variant="outline" size="sm"><Link href="/predictor">Attendance Predictor</Link></Button>
              <Button asChild variant="outline" size="sm"><Link href="/today">Today</Link></Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Overall Attendance</CardTitle>
            <CardDescription>Eligible percentage across subjects.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-3">
            <ProgressRing value={Math.round(d.attendancePercent || 0)} size={112} />
            <p className="text-center text-sm text-muted-foreground">
              {d.attendancePercent ? "Keep it above 75% in every subject." : "Loads live after sign-in."}
            </p>
            <Button asChild variant="outline" size="sm"><Link href="/predictor">Can I miss a class?</Link></Button>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle>Mentor Details</CardTitle>
            <Button asChild variant="ghost" size="sm"><Link href="/mentor">Full details <ArrowRight /></Link></Button>
          </CardHeader>
          <CardContent>
            <Table><TableBody>
              {[["E.Code", d.mentor?.eCode], ["Name", d.mentor?.name], ["Designation", d.mentor?.designation],
                ["Contact No", d.mentor?.contactNo], ["Email Id", d.mentor?.email]].map(([k, v]) => (
                <TableRow key={k as string}>
                  <TableCell className="w-36 text-muted-foreground">{k}</TableCell>
                  <TableCell className={k === "Name" ? "font-medium" : ""}>{v || "—"}</TableCell>
                </TableRow>
              ))}
            </TableBody></Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Today&apos;s Classes</CardTitle>
              <CardDescription>From My Time Table.</CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm"><Link href="/timetable">My Time Table <ArrowRight /></Link></Button>
          </CardHeader>
          <CardContent className="space-y-2">
            {d.upcomingClasses.length ? d.upcomingClasses.map((c: any, i: number) => (
              <div key={`${c.time}-${c.subject}-${i}`} className="flex items-center justify-between gap-3 rounded-lg border p-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{c.subject}</p>
                  <p className="truncate text-xs text-muted-foreground">{[c.room, c.faculty].filter(Boolean).join(" · ")}</p>
                </div>
                <Badge variant="secondary" className="shrink-0 tabular-nums">{c.time}{c.end ? `–${c.end}` : ""}</Badge>
              </div>
            )) : <EmptyState title="No classes loaded for today" desc="Your live timetable appears here after sign-in." />}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Notifications</CardTitle>
            <CardDescription>Latest from your portal home.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-1">
            {d.notifications.length ? d.notifications.slice(0, 4).map((n: any, i: number) => (
              <Link key={n.id || i} href="/notices" className="flex gap-3 rounded-lg p-2 transition-colors hover:bg-accent">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted"><Bell className="h-4 w-4" /></span>
                <span className="min-w-0">
                  <span className="line-clamp-2 text-sm font-medium">{n.title}</span>
                  <span className="text-xs text-muted-foreground">{[n.date, n.tag].filter(Boolean).join(" · ")}</span>
                </span>
              </Link>
            )) : <EmptyState title="No notifications" desc="Nothing on your portal home right now." />}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Upcoming Events</CardTitle>
            <CardDescription>From your portal home.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {(d.upcomingEvents || []).length ? d.upcomingEvents.map((e: any, i: number) => (
              <div key={i} className="flex items-center justify-between gap-3 rounded-lg border p-3">
                <div className="flex min-w-0 items-center gap-3">
                  <CalendarDays className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{e.title}</p>
                    <p className="truncate text-xs text-muted-foreground">{[e.venue, e.tag].filter(Boolean).join(" · ")}</p>
                  </div>
                </div>
                {e.date && <Badge variant="outline" className="shrink-0">{e.date}</Badge>}
              </div>
            )) : <EmptyState title="No upcoming events loaded" desc="Events from your portal home appear here after sign-in." />}
          </CardContent>
        </Card>
      </section>

      <section aria-label="My Question Or Queries" className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">My Question Or Queries</h2>
          <p className="mt-1 text-sm text-muted-foreground">Raise a new query or track your query history.</p>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader><CardTitle>New Query</CardTitle></CardHeader>
            <CardContent>
              <PortalForm endpoint="/api/portal/queries" submitLabel="Save Query Draft" fields={[
                { name: "category", label: "Category", type: "select", options: d.queryCategories, required: true },
                { name: "type", label: "Type", type: "select", options: d.queryTypes, required: true },
                { name: "subject", label: "Subject", required: true },
                { name: "description", label: "Description", type: "textarea", required: true },
              ]} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle>Query History</CardTitle>
              <Button asChild variant="ghost" size="sm"><Link href="/queries">View All <ArrowRight /></Link></Button>
            </CardHeader>
            <CardContent>
              {d.queries.length ? (
                <Table>
                  <TableHeader><TableRow>
                    <TableHead>Query No</TableHead><TableHead>Date</TableHead><TableHead>Subject</TableHead>
                    <TableHead>Status</TableHead><TableHead>Forward To</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {d.queries.map((q: any, i: number) => (
                      <TableRow key={q.queryNo || i}>
                        <TableCell className="tabular-nums">{q.queryNo}</TableCell><TableCell>{q.date}</TableCell>
                        <TableCell className="font-medium">{q.subject}</TableCell>
                        <TableCell><Badge variant="secondary">{q.status}</Badge></TableCell>
                        <TableCell>{q.forwardTo}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : <EmptyState title="No queries loaded" desc="Your live query history appears here after sign-in." />}
            </CardContent>
          </Card>
        </div>
      </section>

      <section aria-label="Quick links" className="space-y-3">
        <h2 className="flex items-center gap-2 text-xl font-semibold tracking-tight">
          <GraduationCap className="h-5 w-5" /> Quick Links
        </h2>
        <QuickLinks />
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <Wallet className="h-3.5 w-3.5" /> Fee payment stays on the official portal — this app only reads and displays your live records.
        </p>
      </section>
    </div>
  );
}
