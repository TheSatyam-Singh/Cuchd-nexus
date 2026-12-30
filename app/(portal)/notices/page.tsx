import { PageHead } from "@/components/chrome";
import { getNotices } from "@/lib/upstream";
import { noticesPayload } from "@/lib/data";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function Notices() {
  const session = await getSession();
  // Real mode (local/private, account owner signed in): notifications are
  // parsed live from the Notifications block on StudentHome.aspx.   // mode: live notices. Read-only upstream — nothing is posted from here.
  const n = session
    ? await noticesPayload(session)
    : { ...(await getNotices()), source: "real" as const, error: "" };
  const live = n.source === "real" && !n.error;
  return (<>
    <PageHead title="Notifications" sub="Announcements from the university" />
    <p style={{ margin: "0 0 16px" }}>
      <span className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold bg-secondary text-secondary-foreground ${live ? "" : ""}}`}>
        {live ? "Live data · students.cuchd.in" : "Not loaded — sign in"}
      </span>
      <span className="text-muted-foreground text-sm" style={{ marginLeft: 8 }}>
        {n.notices.length} notification{n.notices.length === 1 ? "" : "s"}
      </span>
    </p>
    {n.error && <div className="mb-4 rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive" role="alert" style={{ marginBottom: 16 }}>{n.error}</div>}
    <div className="rounded-xl border bg-card text-card-foreground shadow p-6">
      {n.notices.length ? n.notices.map(notice => <div className="border-b py-3 last:border-0" key={notice.id}>
        {notice.tag && <span className="inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold bg-secondary text-secondary-foreground">{notice.tag}</span>}{" "}
        {notice.date && <span className="text-muted-foreground text-sm">{notice.date}</span>}
        <div style={{ fontWeight: 650, fontSize: 16, marginTop: 8 }}>{notice.title}</div>
        {notice.body && <p className="text-muted-foreground" style={{ margin: "6px 0 0" }}>{notice.body}</p>}
      </div>) : (
        <p className="text-muted-foreground" style={{ margin: 0 }}>
          No notifications{live ? " found on your CU portal home page" : " to show"}.
        </p>
      )}
    </div>
    <p className="text-muted-foreground text-sm mt-4">
      {live
        ? "Loaded live from your CU portal home page. Opening a notification's full text stays on students.cuchd.in."
        : "No notifications loaded — sign in to load live notifications."}
    </p>
  </>);
}
