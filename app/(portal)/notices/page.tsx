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
      <span className={`badge ${live ? "blue" : ""}`}>
        {live ? "Live data · students.cuchd.in" : "Not loaded — sign in"}
      </span>
      <span className="muted small" style={{ marginLeft: 8 }}>
        {n.notices.length} notification{n.notices.length === 1 ? "" : "s"}
      </span>
    </p>
    {n.error && <div className="error" role="alert" style={{ marginBottom: 16 }}>{n.error}</div>}
    <div className="card">
      {n.notices.length ? n.notices.map(notice => <div className="notice-item" key={notice.id}>
        {notice.tag && <span className="badge blue">{notice.tag}</span>}{" "}
        {notice.date && <span className="muted small">{notice.date}</span>}
        <div style={{ fontWeight: 650, fontSize: 16, marginTop: 8 }}>{notice.title}</div>
        {notice.body && <p className="muted" style={{ margin: "6px 0 0" }}>{notice.body}</p>}
      </div>) : (
        <p className="muted" style={{ margin: 0 }}>
          No notifications{live ? " found on your CU portal home page" : " to show"}.
        </p>
      )}
    </div>
    <p className="muted small mt">
      {live
        ? "Loaded live from your CU portal home page. Opening a notification's full text stays on students.cuchd.in."
        : "No notifications loaded — sign in to load live notifications."}
    </p>
  </>);
}
