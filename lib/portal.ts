/**
 * Corrected structural map of the real CU student portal (students.cuchd.in),
 * captured from its navigation only — 25 main-nav items in order, submenu
 * items and page structure. No personal data. The sidebar, search, dynamic
 * section pages and /api/portal/* endpoints are all driven from this tree.
 */
export type PortalItem = { slug: string; title: string; desc: string; href?: string; group?: string };
export type PortalSection = { slug: string; title: string; desc: string; items: PortalItem[] };

const item = (slug: string, title: string, desc: string, href?: string, group?: string): PortalItem => ({ slug, title, desc, href, group });
const section = (slug: string, title: string, desc: string, items: PortalItem[]): PortalSection => ({ slug, title, desc, items });

export const PORTAL_SECTIONS: PortalSection[] = [
  section("academics", "Academics", "Attendance, timetable, mentor, DLL, internship and project services.", [
    item("my-attendance", "My Attendance", "Subject-wise present, total, duty leave and eligible percentage.", "/attendance"),
    item("my-time-table", "My Time Table", "Your weekly class schedule.", "/timetable"),
    item("academics-mentor", "Academics Mentor", "Mentor details and contact information.", "/mentor"),
    item("book-appointment", "Book Appointment", "Book a meeting slot with your mentor or faculty."),
    item("course-registration", "Course Registration", "Register for this semester's courses.", "/course-registration"),
    item("my-course", "My Course", "Registered courses and academic performance.", "/courses"),
    item("dll-gp-choice", "GP Choice", "Choose your DLL general-proficiency course.", undefined, "DLL"),
    item("dll-moocs-registration", "MOOCs Registration", "Register for MOOC courses under DLL.", undefined, "DLL"),
    item("internship", "Internship", "Internship records, NOC and reports.", undefined, "Internship"),
    item("project-dashboard", "Dashboard", "Your project status, guide and milestones.", undefined, "Project"),
    item("project-request", "Request", "Raise a project-related request.", undefined, "Project"),
    item("social-internship", "Social Internship", "Social internship activities and reports."),
    item("credited-internship", "Credited Internship", "Credited internship registration and records."),
  ]),
  section("accounts", "Accounts", "Fee receipts, accounts statement and fee submission.", [
    item("accounts-receipt", "Accounts Receipt", "Fee receipts and payment history.", "/fees"),
    item("accounts-statement", "Accounts Statement / Fee Payment", "Fee heads with due, paid and balance; pay online.", "/accounts-statement"),
    item("fee-submission-appointment", "Fee Submission Appointment", "Book an appointment for fee submission."),
  ]),
  section("administration", "Administration", "Feedback, ID card and student information.", [
    item("feedback", "Feedback", "Submit feedback about courses and services."),
    item("student-id-card", "Student ID Card", "Your digital student identity card.", "/student-id-card"),
    item("student-info", "Student Info", "Personal and program information on record.", "/profile"),
  ]),
  section("apply-for-loan-documents", "Apply for Loan Documents", "Documents required for education-loan applications.", [
    item("apply", "Apply for Loan Documents", "Request bonafide and fee-structure documents for a loan."),
  ]),
  section("apply-for-noc", "Apply for NOC", "No Objection Certificate applications.", [
    item("apply", "Apply for NOC", "Apply for a general No Objection Certificate."),
  ]),
  section("apply-internship-noc", "Apply Internship NOC", "Apply for a No Objection Certificate for an internship.", [
    item("apply", "Apply Internship NOC", "Internship NOC application form.", "/internship-noc"),
  ]),
  section("csw", "Centre For Student Wellbeing (CSW)", "Student wellbeing, counselling and support.", [
    item("apply-request", "Apply Request", "Request wellbeing support or counselling."),
    item("home", "Home", "Student wellbeing centre home."),
    item("profile", "Profile", "Your wellbeing profile and preferences."),
    item("resource-room", "Resource Room", "Wellbeing resources and reading material."),
  ]),
  section("counseling-therapy-clinic-registration", "Counseling Therapy Clinic Registration", "Register for the counselling therapy clinic.", [
    item("registration", "Clinic Registration", "Register for a counselling therapy clinic session."),
  ]),
  section("dcpd", "DCPD", "Dept of Career Planning & Development.", [
    item("activities", "DCPD Activities", "Career-planning activities and sessions."),
    item("registration", "DCPD Registration", "Register for DCPD programs."),
    item("registration-cancellation", "DCPD Registration Cancellation", "Cancel an existing DCPD registration."),
    item("registration-history", "DCPD Registration History", "Your past DCPD registrations."),
    item("student-registration-details", "DCPD Student Registration Details", "Your DCPD registration details."),
    item("placement-drives-attendance", "Placement Drives Attendance", "Attendance record for placement drives."),
  ]),
  section("dll-mooc-coordinator-list", "DLL MOOC Coordinator List", "MOOC coordinators by department.", [
    item("coordinator-list", "Coordinator List", "Department-wise DLL MOOC coordinators and contacts."),
  ]),
  section("e-library", "E Library", "Digital books, journals and question papers.", [
    item("e-books", "E Books", "Browse and read e-books."),
    item("e-journals", "E Journals", "Browse subscribed e-journals."),
    item("e-magazines", "E Magazines", "Browse e-magazines."),
    item("e-newspapers", "E Newspapers", "Read daily e-newspapers."),
    item("question-papers", "Question Papers", "Previous examination question papers."),
  ]),
  section("examination", "Examination", "Results, grade cards and exam requests.", [
    item("dmc-status", "DMC Status", "Detailed Marks Card dispatch status."),
    item("exam-form-status", "Exam Form Status", "Status of your examination form."),
    item("grade-card", "Grade Card", "Semester grade card with SGPA and CGPA.", "/grade-card"),
    item("internal-exam-absent-status", "Internal Exam Absent Status", "Absence status for internal examinations."),
    item("internal-exam-request-status", "Internal Exam Request Status", "Status of internal exam requests."),
    item("reappear-result", "Reappear Result", "Results of reappear examinations."),
    item("result-regular", "Result (Regular)", "Regular semester results with SGPA blocks and CGPA.", "/results", "Result"),
    item("revaluation-request-status", "Revaluation Request Status", "Status of revaluation requests."),
    item("raise-query", "Raise Query", "Raise an examination-related query.", "/queries"),
  ]),
  section("hostel", "Hostel", "Hostel allotment and policies.", [
    item("details", "Details", "Your hostel, room and mess details.", "/hostel"),
    item("refund-policy", "Refund Policy", "Hostel fee refund policy."),
  ]),
  section("internships-view-apply", "Internships View/Apply", "Browse and apply for internships.", [
    item("view-apply", "View / Apply Internships", "Open internship listings and your applications."),
  ]),
  section("library", "Library", "Book search, issued books and suggestions.", [
    item("book-search", "Book Search", "Search the library catalogue."),
    item("books-issued", "Books Issued", "Books currently issued to you.", "/library"),
    item("my-suggestion", "My Suggestion", "Suggest a book for the library."),
  ]),
  section("my-profile", "My Profile", "Your student profile.", [
    item("profile", "My Profile", "Personal, program, address and guardian details.", "/profile"),
  ]),
  section("my-research-profile", "My Research Profile", "Research publications and profile.", [
    item("overview", "Research Profile Overview", "Publications, citations and research interests."),
  ]),
  section("online-test", "Online Test", "Online tests and assessments.", [
    item("tests", "Online Tests", "Scheduled online tests and past attempts."),
  ]),
  section("phd-research-supervision", "Ph.D Research & Supervision", "Ph.D research progress and supervision.", [
    item("overview", "Ph.D Overview", "Research progress, coursework and supervisor services."),
  ]),
  section("student-leave-application", "Student Leave Application", "Apply for and track leave.", [
    item("duty-leave", "Duty Leave", "Duty leave applications and status.", "/leave"),
  ]),
  section("student-placement", "Student Placement", "Placement drives and offers.", [
    item("overview", "Placement Overview", "Upcoming drives, eligibility and offers."),
  ]),
  section("srms", "Student Relation Management System", "Complaints, feedback, queries and document requests.", [
    item("complaint", "Complaint", "Raise a complaint with the university.", "/srms/complaint"),
    item("feedback", "Feedback (SRMS)", "Share feedback through SRMS."),
    item("query-history", "Query History", "Your questions, queries and their status.", "/queries"),
    item("request-document", "Request Document", "Request official documents and certificates.", "/srms/request-document"),
  ]),
  section("tpp-uilah", "TPP UILAH", "Training & Placement Preparation — UILAH.", [
    item("overview", "TPP UILAH Overview", "Aptitude, coding and interview preparation tracks."),
  ]),
  section("transport", "Transport", "University transport services.", [
    item("details", "Details", "Your bus route and transport details.", "/transport"),
    item("e-mobility-service", "E-Mobility Service", "Campus e-mobility services."),
    item("transport-consent", "Transport Consent", "Consent for transport facility usage."),
  ]),
  section("ucmc", "UCMC", "University Center for Mentoring and Career Counselling.", [
    item("competitive-exams", "Competitive Exams Career Options", "Career options through competitive examinations."),
  ]),
];

/** Quick-link cards shown on portal pages (mirrors the real portal). */
export const QUICK_LINKS: { title: string; desc: string; href: string }[] = [
  { title: "Important Links", desc: "University notices, circulars and official links.", href: "/notices" },
  { title: "Student Facilitation", desc: "Helpdesk and student support services.", href: "/queries" },
  { title: "Anti Ragging", desc: "Anti-ragging policy, helpline and reporting.", href: "/portal/srms/complaint" },
  { title: "CU LMS", desc: "Learning management system — courses and materials.", href: "/courses" },
  { title: "My University Email", desc: "Your university mailbox and account.", href: "/settings" },
];

export function itemHref(sectionSlug: string, it: PortalItem): string {
  return it.href || `/portal/${sectionSlug}/${it.slug}`;
}
export function findSection(slug: string): PortalSection | undefined {
  return PORTAL_SECTIONS.find(s => s.slug === slug);
}
export function findItem(sectionSlug: string, itemSlug: string): { section: PortalSection; item: PortalItem } | undefined {
  const sec = findSection(sectionSlug);
  const it = sec?.items.find(i => i.slug === itemSlug);
  return sec && it ? { section: sec, item: it } : undefined;
}
/** Flat list for topbar search: every section and item with its href. */
export function allPortalLinks(): { href: string; label: string; group: string }[] {
  const links = [
    { href: "/dashboard", label: "Home", group: "Overview" },
    { href: "/queries", label: "My Question Or Queries", group: "Overview" },
    { href: "/mentor", label: "Mentor Details", group: "Overview" },
    { href: "/notices", label: "Notifications", group: "Overview" },
    { href: "/accounts-statement", label: "Accounts Statement / Fee Payment", group: "Accounts" },
    { href: "/settings", label: "Settings", group: "Account" },
  ];
  for (const sec of PORTAL_SECTIONS) {
    links.push({ href: `/portal/${sec.slug}`, label: sec.title, group: "Sections" });
    for (const it of sec.items) links.push({ href: itemHref(sec.slug, it), label: it.group ? `${it.group} › ${it.title}` : it.title, group: sec.title });
  }
  for (const q of QUICK_LINKS) links.push({ href: q.href, label: q.title, group: "Quick Links" });
  return links;
}
