# CU Nexus

A new frontend for the Chandigarh University student portal
(students.cuchd.in / CUIMS), in an original Facebook-inspired design
language: blue (#1877F2) primary, grey (#F0F2F5) canvas, white rounded
cards, fixed top navbar with search + center tabs, left nav with circular
icon chips, center feed, right rail (shortcuts/notices), stories-style
quick-link circles, post-style notice cards, reaction-style stat chips,
FB-style dark mode (#18191A / #242526), mobile bottom tab bar, skeleton
loaders. No Facebook logos, assets or trademarks.

## Real login only — no demo

There is **no demo mode, no demo data, no one-tap entry, and no
app-generated captcha**. Login is exactly what CU asks for:

1. Enter your **UID** → "Load captcha" runs CU step 1 (User Id → NEXT)
   on students.cuchd.in and relays the **exact captcha image CU
   generated** (refresh button re-runs step 1 for a fresh image).
2. Type your **password** + the **captcha value** → forwarded once in
   the CU WebForms postback (LandingPage → StudentHome), then discarded.
   Password is never stored, logged or echoed; only the upstream session
   cookies are kept, AES-256-GCM encrypted, in a signed httpOnly cookie
   (30-day sliding refresh). Captcha is never auto-solved/bypassed.

All data is parsed live from CU ASPX endpoints after login. Before login
or after session expiry you get login/empty states — never fabricated
records. Manual Mode is your own on-device data only.

**Local/private only:** real credential login is refused on a public
Vercel deployment (`realModeBlocked()`), so portal passwords are never
collected on a public site.

Login hardening: UID trim/uppercase + format check, show/hide password,
caps-lock hint, large captcha input, double-submit prevention, Enter-key
flow, autofocus, errors scroll into view (`role=alert`), specific errors
parsed from CU's response (wrong captcha / wrong password / unknown UID /
locked / captcha expired → fresh captcha auto-loaded / upstream timeout
or unreachable → Retry), 20s timeouts with one safe retry for GETs only
(never blind-retry the credential POST), 5-minute pending-login TTL.

## Run

```bash
npm install
cp .env.example .env.local   # set SESSION_SECRET to a long random string
npm run build && npm start   # http://localhost:3300
```

## Parsed ASPX endpoints (live, read-only)

| Page | CU endpoint |
|---|---|
| Home feed, notifications, queries, mentor | `/StudentHome.aspx` |
| My Attendance (+ predictor) | `/frmStudentCourseWiseAttendanceSummary.aspx` |
| My Time Table / Today | `/frmMyTimeTable.aspx` |
| My Profile / Student ID | `/frmStudentProfile.aspx` |
| Fees, receipts, accounts statement | `/frmAccountStudentDetails.aspx` |
| Results / Grade Card / CGPA | `/result.aspx` |
| Internship NOC | `/frmStudentInternshipNOC.aspx` |
| Login | `/Login.aspx` → `/LandingPage.aspx` → `/StudentHome.aspx` |

All 25 portal sections + submenus are mapped in `lib/portal.ts` and
rendered at `/portal/[section]` and `/portal/[section]/[item]`; sections
without a live parser yet show honest empty states. Form submissions
(queries, leave, SRMS, NOC…) are local drafts only
(`submittedToPortal:false`) — nothing is posted to CU.

## Pages

Login, home feed (`/dashboard`), Today, Attendance Predictor, Grades &
CGPA, Manual Mode (localStorage, timetable-photo assisted entry,
import/export), Attendance, Timetable, Results, Grade Card, Fees,
Accounts Statement, Fee Payment, Profile, Student ID, Notices, Queries,
Mentor, Internship NOC, Leave (+apply), SRMS (complaint/document),
Course Registration, Courses, Exams, Library, Hostel, Transport,
Settings, dynamic portal sections/items.

## APIs

Every data page has a matching `/api/*` endpoint tagged `source:"real"`;
expired upstream session → `401 {code:"SESSION_EXPIRED"}`. Auth:
`GET/POST /api/auth/captcha` (POST relays CU captcha, refresh = POST
again), `GET /api/auth/captcha/image`, `POST /api/auth/login`,
`POST /api/auth/logout`, `GET /api/auth/me`, `POST /api/auth/refresh`.

## Offline

Last live payloads cached in localStorage with an "offline — last
updated" banner; app-shell service worker (`public/sw.js`); Manual Mode
works fully offline.
