/**
 * Empty-state shapes ONLY. CU Nexus has NO demo mode and no fabricated
 * records: every real record comes from parsing students.cuchd.in ASPX
 * pages after the account owner signs in (lib/upstream-real.ts, wired in
 * lib/data.ts). These getters return empty structures so pages render
 * honest empty / sign-in states before login or after session expiry.
 */
export type Profile = { uid: string; name: string; program: string; branch: string; institute: string; department: string; semester: number; section: string; email: string; phone: string; mentor: string; batch: string; dob: string; gender: string; category: string; permanentAddress: string; correspondenceAddress: string; fatherName: string; motherName: string; guardianName: string; guardianPhone: string };
const emptyProfile = (uid = ""): Profile => ({ uid, name: "", program: "", branch: "", institute: "", department: "", semester: 0, section: "", email: "", phone: "", mentor: "", batch: "", dob: "", gender: "", category: "", permanentAddress: "", correspondenceAddress: "", fatherName: "", motherName: "", guardianName: "", guardianPhone: "" });

export async function getProfile(uid?: string): Promise<Profile> { return emptyProfile(uid || ""); }
export async function getAttendance() { return { overall: 0, eligibleOverall: 0, attended: 0, total: 0, subjects: [] as any[] }; }
export async function getTimetable() { return { days: [] as { day: string; slots: any[] }[] }; }
export async function getResults() {
  return {
    cgpa: 0, resultTypes: [] as string[],
    header: { program: "", uid: "", name: "", fatherName: "", motherName: "" },
    disclaimer: "", semesters: [] as any[],
  };
}
export async function getFees(uid?: string) {
  return {
    currency: "INR", statement: [] as any[], dues: [] as any[], receipts: [] as any[],
    totalDue: 0, totalPaid: 0,
    identity: { uid: uid || "", name: "", program: "", semester: 0 },
  };
}
export async function getAccountsStatement(uid?: string) { return getFees(uid); }
export async function getNotices() { return { notices: [] as any[] }; }
export async function getCourses() { return { courses: [] as any[] }; }
export async function getExams() { return { exams: [] as any[] }; }
export async function getLibrary() { return { issued: [] as any[], history: [] as any[] }; }
export async function getDashboard(uid?: string) {
  return {
    profile: emptyProfile(uid || ""), attendancePercent: 0, cgpa: 0, feeDue: 0,
    upcomingClasses: [] as any[], notices: [] as any[], nextExam: null,
  };
}
export { mentor, queryHistory, queryCategories, queryTypes, upcomingEvents, leaveHistory, getPortalHome, getPortalSection, getPortalItem, getPortalIndex } from "./upstream-portal";
import { getPortalHome } from "./upstream-portal";
export async function getHome(uid?: string) {
  const d = await getDashboard(uid);
  const home = getPortalHome();
  return {
    ...d, currentCgpa: 0, currentSemester: 0, pendingFee: 0,
    notifications: [] as any[], notificationCount: 0, courseAttendance: [] as any[],
    mentor: home.mentor, queries: home.queries,
    queryCategories: home.queryCategories, queryTypes: home.queryTypes,
    upcomingEvents: home.events,
  };
}
export async function getInternshipNoc(uid?: string) {
  return {
    prefill: { name: "", uid: uid || "", institute: "", department: "", program: "", phone: "", email: "" },
    options: { internshipType: [] as string[], internshipCategory: [] as string[], organisationType: [] as string[] },
    applications: { headers: [] as string[], rows: [] as string[][] },
    submissionEnabled: false,
  };
}
