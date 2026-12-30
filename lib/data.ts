import { decryptUpstream, type Session } from "./auth";
import { json } from "./api";
import {
  SessionExpiredError, realHome, realAttendance, realTimetable,
  realProfile, realAccounts, realResult, realInternshipNoc, realQueries, type CookieJar,
} from "./upstream-real";
import {
  getDashboard, getHome, getAttendance, getTimetable, getProfile,
  getFees, getResults, getNotices, getExams, getInternshipNoc, getPortalHome, leaveHistory,
} from "./upstream";

/**
 * CU Nexus is real-only: NO demo mode, no fabricated records. Data is
 * fetched live from students.cuchd.in ASPX pages using the encrypted
 * upstream cookie jar from the owner's own login, tagged source:"real".
 * Before login / on expiry: empty shapes + SESSION_EXPIRED so the UI
 * prompts a fresh login with the portal's own captcha.
 */
export function upstreamJar(session: Session | null): CookieJar | null {
  if (!session || session.mode !== "real") return null;
  return decryptUpstream(session.upstream);
}

async function serve(session: Session, real: (jar: CookieJar) => Promise<any>, empty: () => Promise<any>) {
  const jar = upstreamJar(session);
  if (!jar) return json({ error: "Sign in with your CU account to load live data.", code: "SESSION_EXPIRED", source: "real" }, 401);
  try {
    return json({ ...(await real(jar) as object), source: "real" });
  } catch (e: any) {
    if (e instanceof SessionExpiredError || e?.code === "SESSION_EXPIRED") {
      return json({ error: e.message, code: "SESSION_EXPIRED", source: "real" }, 401);
    }
    return json({ error: e?.message || "Could not fetch data from students.cuchd.in.", code: "UPSTREAM_ERROR", source: "real" }, 502);
  }
}

export function dashboardData(session: Session) {
  return serve(session, async jar => {
    const [home, att, acc, tt] = await Promise.all([
      realHome(jar), realAttendance(jar), realAccounts(jar, session.uid), realTimetable(jar),
    ]);
    const today = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][new Date().getDay()];
    return {
      profile: { uid: session.uid, name: session.name, semester: home.currentSemester },
      attendancePercent: att.overall, cgpa: home.currentCgpa, feeDue: acc.totalDue,
      upcomingClasses: tt.days.find(d => d.day === today)?.slots || tt.days[0]?.slots || [],
      notices: home.notifications.slice(0, 3), nextExam: null,
    };
  }, () => getDashboard(session.uid));
}

export function homeData(session: Session) {
  return serve(session, async jar => {
    const [home, att, acc, tt] = await Promise.all([
      realHome(jar), realAttendance(jar), realAccounts(jar, session.uid), realTimetable(jar),
    ]);
    const today = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][new Date().getDay()];
    return {
      profile: { uid: session.uid, name: session.name, semester: home.currentSemester },
      attendancePercent: att.overall, cgpa: home.currentCgpa, feeDue: acc.totalDue,
      upcomingClasses: tt.days.find(d => d.day === today)?.slots || tt.days[0]?.slots || [],
      notices: home.notifications.slice(0, 3), nextExam: null,
      currentCgpa: home.currentCgpa, currentSemester: home.currentSemester,
      pendingFee: home.pendingFee || acc.totalDue,
      notifications: home.notifications, notificationCount: home.notificationCount,
      courseAttendance: home.courseAttendance.length ? home.courseAttendance
        : att.subjects.map(s => ({ subjectCode: s.code, subjectName: s.subject, present: s.attended, total: s.total, dutyLeave: s.dutyLeave, eligiblePercent: s.eligiblePercent })),
      mentor: home.mentor, queries: home.queries,
      queryCategories: home.queryCategories,
      queryTypes: home.queryTypes,
      upcomingEvents: home.upcomingEvents || [],
    };
  }, () => getHome(session.uid));
}

/** Attendance payload for both the /attendance page (server component) and
 *  GET /api/attendance. Real mode parses
 *  frmStudentCourseWiseAttendanceSummary.aspx live (header-driven, with the
 *  StudentHome course table as fallback); empty state when not signed in
 *  off, with an error note rather than silently faking live data.
 *  Read-only upstream. */
export async function attendancePayload(session: Session) {
  const jar = upstreamJar(session);
  if (!jar) return { ...(await getAttendance()), source: "real" as const, error: "Sign in with your CU account to load live data." };
  try {
    return { ...(await realAttendance(jar)), source: "real" as const, error: "" };
  } catch (e: any) {
    const expired = e instanceof SessionExpiredError || e?.code === "SESSION_EXPIRED";
    return {
      ...(await getAttendance()), source: "real" as const,
      error: expired
        ? "Your CU portal session has expired. Sign in again to load your live attendance."
        : "Could not load live attendance from students.cuchd.in; no data is shown until it loads live.",
    };
  }
}
export async function attendanceData(session: Session) {
  const payload = await attendancePayload(session);
  if (payload.error && payload.source === "real" && /(expired|Sign in)/i.test(payload.error)) {
    return json({ error: payload.error, code: "SESSION_EXPIRED", source: "real" }, 401);
  }
  return json(payload);
}
/** My Time Table payload for the /timetable page and GET /api/timetable
 *  (the Today view reads the same API). Real mode parses
 *  frmMyTimeTable.aspx live (day-grid or list layout, header-driven);
 *  empty state when not signed in — never fabricated data. Read-only upstream. */
export async function timetablePayload(session: Session) {
  const jar = upstreamJar(session);
  if (!jar) return { ...(await getTimetable()), source: "real" as const, error: "Sign in with your CU account to load live data." };
  try {
    return { ...(await realTimetable(jar)), source: "real" as const, error: "" };
  } catch (e: any) {
    const expired = e instanceof SessionExpiredError || e?.code === "SESSION_EXPIRED";
    return {
      ...(await getTimetable()), source: "real" as const,
      error: expired
        ? "Your CU portal session has expired. Sign in again to load your live timetable."
        : "Could not load your live timetable from students.cuchd.in; no data is shown until it loads live.",
    };
  }
}
export async function timetableData(session: Session) {
  const payload = await timetablePayload(session);
  if (payload.error && payload.source === "real" && /(expired|Sign in)/i.test(payload.error)) {
    return json({ error: payload.error, code: "SESSION_EXPIRED", source: "real" }, 401);
  }
  return json(payload);
}
/** My Profile payload for the /profile + /student-id-card pages and
 *  GET /api/profile. Real mode parses frmStudentProfile.aspx live
 *  (exact-label matching, prefilled form controls as fallback);  *  fallback when upstream is off, with an error note rather than silently
 *  faking live data. Read-only upstream: contact updates stay a local
 *  local draft and are never posted to students.cuchd.in. */
export async function profilePayload(session: Session) {
  const jar = upstreamJar(session);
  if (!jar) {
    const empty = await getProfile(session.uid);
    return {
      ...empty, fieldsFound: 0,
      submissionEnabled: false, source: "real" as const,
      error: "Sign in with your CU account to load your live profile.",
    };
  }
  try {
    const real = await realProfile(jar, session.uid);
    return { ...real, name: real.name || session.name || "", source: "real" as const, error: "" };
  } catch (e: any) {
    const expired = e instanceof SessionExpiredError || e?.code === "SESSION_EXPIRED";
    const empty = await getProfile(session.uid);
    return {
      ...empty, fieldsFound: 0,
      submissionEnabled: false, source: "real" as const,
      error: expired
        ? "Your CU portal session has expired. Sign in again to load your live profile."
        : "Could not load your live profile from students.cuchd.in; no data is shown until it loads live.",
    };
  }
}
export async function profileData(session: Session) {
  const payload = await profilePayload(session);
  if (payload.error && payload.source === "real" && /(expired|Sign in)/i.test(payload.error)) {
    return json({ error: payload.error, code: "SESSION_EXPIRED", source: "real" }, 401);
  }
  return json(payload);
}
/** Accounts payload (statement + dues + receipts) shared by the Fees /
 *  Accounts Receipt page, the Accounts Statement page and their APIs.
 *  Real mode fetches/parses frmAccountStudentDetails.aspx live — including
 *  the receipt/payment-history table when the portal serves one — and
 *  empty state with an error note — never fabricated data. */
export async function accountsPayload(session: Session) {
  const jar = upstreamJar(session);
  if (!jar) return { ...(await getFees(session.uid)), source: "real" as const, error: "Sign in with your CU account to load live data." };
  try {
    return { ...(await realAccounts(jar, session.uid)), source: "real" as const, error: "" };
  } catch (e: any) {
    const expired = e instanceof SessionExpiredError || e?.code === "SESSION_EXPIRED";
    return {
      ...(await getFees(session.uid)), source: "real" as const,
      error: expired
        ? "Your CU portal session has expired. Sign in again to load your live accounts statement and receipts."
        : "Could not load live accounts data from students.cuchd.in; no data is shown until it loads live.",
    };
  }
}
async function accountsData(session: Session) {
  const payload = await accountsPayload(session);
  if (payload.error && payload.source === "real" && /(expired|Sign in)/i.test(payload.error)) {
    return json({ error: payload.error, code: "SESSION_EXPIRED", source: "real" }, 401);
  }
  return json(payload);
}
export const feesData = (s: Session) => accountsData(s);
export const accountsStatementData = (s: Session) => accountsData(s);
/** Result (Regular) payload for the /results + /grade-card pages and
 *  GET /api/results. Real mode fetches/parses result.aspx live (identity
 *  header, CGPA, per-semester subject tables with printed or computed
 *  SGPA); empty state when not signed in, with an error note rather
 *  than silently faking live data. Read-only upstream. */
export async function resultsPayload(session: Session) {
  const jar = upstreamJar(session);
  if (!jar) return { ...(await getResults()), source: "real" as const, error: "Sign in with your CU account to load live data." };
  try {
    return { ...(await realResult(jar, session.uid)), source: "real" as const, error: "" };
  } catch (e: any) {
    const expired = e instanceof SessionExpiredError || e?.code === "SESSION_EXPIRED";
    return {
      ...(await getResults()), source: "real" as const,
      error: expired
        ? "Your CU portal session has expired. Sign in again to load your live result."
        : "Could not load your live result from students.cuchd.in; no data is shown until it loads live.",
    };
  }
}
export async function resultsData(session: Session) {
  const payload = await resultsPayload(session);
  if (payload.error && payload.source === "real" && /(expired|Sign in)/i.test(payload.error)) {
    return json({ error: payload.error, code: "SESSION_EXPIRED", source: "real" }, 401);
  }
  return json(payload);
}
/** Notifications payload for both the /notices page (server component) and
 *  /api/notices. Real mode parses the Notifications block on
 *  StudentHome.aspx live (); empty state when not signed in, with an error note
 *  rather than silently faking live data. Read-only upstream. */
export async function noticesPayload(session: Session) {
  const jar = upstreamJar(session);
  if (!jar) return { ...(await getNotices()), source: "real" as const, error: "Sign in with your CU account to load live data." };
  try {
    const home = await realHome(jar);
    return { notices: home.notifications, source: "real" as const, error: "" };
  } catch (e: any) {
    const expired = e instanceof SessionExpiredError || e?.code === "SESSION_EXPIRED";
    return {
      ...(await getNotices()), source: "real" as const,
      error: expired
        ? "Your CU portal session has expired. Sign in again to load your live notifications."
        : "Could not load live notifications from students.cuchd.in; no data is shown until it loads live.",
    };
  }
}
export async function noticesData(session: Session) {
  const payload = await noticesPayload(session);
  if (payload.error && payload.source === "real" && /(expired|Sign in)/i.test(payload.error)) {
    return json({ error: payload.error, code: "SESSION_EXPIRED", source: "real" }, 401);
  }
  return json(payload);
}
export const examsData = (s: Session) => serve(s, async () => ({ exams: [], note: "Exam schedule parsing from the Examination section is not wired yet — no records are fabricated." }), () => getExams());

/** Internship NOC payload for both the page (server component) and the API.
 *  Real mode fetches/parses frmStudentInternshipNOC.aspx (prefill, dropdown
 *  options, existing applications) read-only; submission stays draft-only and
 *  is never posted upstream. */
export async function internshipNocPayload(session: Session) {
  const jar = upstreamJar(session);
  if (!jar) return { ...(await getInternshipNoc(session.uid)), source: "real" as const, error: "Sign in with your CU account to load live data." };
  try {
    return { ...(await realInternshipNoc(jar, session.uid)), source: "real" as const, error: "" };
  } catch (e: any) {
    const expired = e instanceof SessionExpiredError || e?.code === "SESSION_EXPIRED";
    return {
      ...(await getInternshipNoc(session.uid)), source: "real" as const,
      error: expired
        ? "Your CU portal session has expired. Sign in again to load your live Internship NOC details."
        : "Could not load live Internship NOC details from students.cuchd.in; no data is shown until it loads live.",
    };
  }
}
export async function internshipNocData(session: Session) {
  const payload = await internshipNocPayload(session);
  if (payload.error && payload.source === "real" && /(expired|Sign in)/i.test(payload.error)) {
    return json({ error: payload.error, code: "SESSION_EXPIRED", source: "real" }, 401);
  }
  return json(payload);
}

/** Queries payload for both the /queries page (server component) and
 *  GET /api/portal/queries. Real mode parses the "My Question Or Queries"
 *  history table and New Query dropdown options on StudentHome.aspx live
 *  (); empty state when not signed in
 *  when upstream is off, with an error note rather than silently faking
 *  live data. Read-only upstream: raising a query stays a local draft and
 *  is never posted to students.cuchd.in. */
function emptyQueries() {
  const home = getPortalHome();
  return { queries: home.queries, categories: home.queryCategories, types: home.queryTypes, submissionEnabled: false };
}
export async function queriesPayload(session: Session) {
  const jar = upstreamJar(session);
  if (!jar) return { ...emptyQueries(), source: "real" as const, error: "Sign in with your CU account to load live data." };
  try {
    return { ...(await realQueries(jar)), source: "real" as const, error: "" };
  } catch (e: any) {
    const expired = e instanceof SessionExpiredError || e?.code === "SESSION_EXPIRED";
    return {
      ...emptyQueries(), source: "real" as const,
      error: expired
        ? "Your CU portal session has expired. Sign in again to load your live query history."
        : "Could not load live query history from students.cuchd.in; no data is shown until it loads live.",
    };
  }
}
export async function queriesData(session: Session) {
  const payload = await queriesPayload(session);
  if (payload.error && payload.source === "real" && /(expired|Sign in)/i.test(payload.error)) {
    return json({ error: payload.error, code: "SESSION_EXPIRED", source: "real" }, 401);
  }
  // `leave` kept for backwards compatibility with the previous GET shape.
  return json({ ...payload, leave: leaveHistory });
}

/** Home feed payload for the dashboard server page. Empty + error when
 *  not signed in / expired — never fabricated. */
export async function homePayload(session: Session | null) {
  const empty = { ...(await getHome(session?.uid)), source: "real" as const, error: "Sign in with your CU account to load your live portal home." };
  if (!session) return empty;
  const jar = upstreamJar(session);
  if (!jar) return empty;
  try {
    const [home, att, acc, tt] = await Promise.all([
      realHome(jar), realAttendance(jar), realAccounts(jar, session.uid), realTimetable(jar),
    ]);
    const today = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][new Date().getDay()];
    return {
      profile: { uid: session.uid, name: session.name, program: "", branch: "", semester: home.currentSemester, section: "" },
      attendancePercent: att.overall, cgpa: home.currentCgpa, feeDue: acc.totalDue,
      upcomingClasses: tt.days.find(d => d.day === today)?.slots || [],
      notices: home.notifications.slice(0, 3), nextExam: null,
      currentCgpa: home.currentCgpa, currentSemester: home.currentSemester,
      pendingFee: home.pendingFee || acc.totalDue,
      notifications: home.notifications, notificationCount: home.notificationCount,
      courseAttendance: home.courseAttendance.length ? home.courseAttendance
        : att.subjects.map(x => ({ subjectCode: x.code, subjectName: x.subject, present: x.attended, total: x.total, dutyLeave: x.dutyLeave, eligiblePercent: x.eligiblePercent })),
      mentor: home.mentor, queries: home.queries,
      queryCategories: home.queryCategories, queryTypes: home.queryTypes,
      upcomingEvents: home.upcomingEvents || [], source: "real" as const, error: "",
    };
  } catch (e: any) {
    const expired = e instanceof SessionExpiredError || e?.code === "SESSION_EXPIRED";
    return { ...empty, error: expired
      ? "Your CU portal session has expired. Sign in again to load your live home feed."
      : "Could not load live data from students.cuchd.in; no data is shown until it loads live." };
  }
}
