# CU Nexus — Features

## 2026-12-30 — shadcn/ui + Vercel design rebuild (exact CUIMS structure)
- UI rebuilt entirely on shadcn/ui (`components.json`, Tailwind 3 +
  tailwindcss-animate, CSS-variable neutral theme, Inter): 24 components in
  `components/ui/` (button, card, input, label, table, tabs, badge, avatar,
  dropdown-menu, dialog, sheet, separator, skeleton, progress, select,
  textarea, switch, tooltip, breadcrumb, command, alert, sonner,
  scroll-area). All Facebook-style CSS/classes removed (grep-clean).
- Structure mirrors students.cuchd.in exactly: login User Id → NEXT →
  password + CU's own captcha → LOGIN → Landing Page → Student Home;
  home cards (Current CGPA, Current Semester, Pending Fee, Notifications),
  My Course & Attendance, Mentor Details, My Question Or Queries,
  Upcoming Events (new header-driven `parseEvents`), quick-link cards,
  footer helpline/Report a Bug; all 25 sections in exact order/names.
- Dynamic: ⌘K command palette + global search, notifications dropdown,
  live clock/next-class Today view, attendance progress rings/bars, SGPA
  chart, skeleton loading, fade-up transitions, dark mode, responsive
  sidebar/sheet drawer/bottom nav, sonner toasts on form drafts.
- Zero demo/fabricated data (grep-verified): every page renders real
  parsed ASPX data (`source:"real"`) or a clean honest empty state.
  Login unchanged: UID + password + original CU captcha relay, password
  never stored, encrypted upstream session, public-deployment guard.
- Verified: `npm run build` green; detached server on port 3300;
  unauthenticated `/login` 200 (CUIMS login copy + captcha relay UI),
  `/dashboard`/`/today`/`/portal/*` 307 → login, data APIs 401,
  `/api/auth/captcha` real-mode. No CU login attempted.


## 2026-12-30 — Initial build
- New project (Next.js App Router + TypeScript); UI superseded same day
  by the shadcn/ui + Vercel design rebuild above.
- **No demo mode** (user correction): login is UID + password + the
  original students.cuchd.in captcha relayed byte-for-byte for the user
  to type; no app captcha, no one-tap entry, no fabricated data anywhere
  (empty/login states before login and on expiry). Manual Mode remains
  as the user's own on-device tool.
- Hardened login: step-1 UID postback → step-2 form + CU captcha relay,
  refresh re-runs step 1, cache-busted image, loading/error/retry states
  (never infinite loading), specific classified errors (wrong captcha,
  wrong password, unknown UID, locked, captcha expired with auto-fresh
  captcha, upstream timeout/unreachable with Retry), mobile-visible
  role=alert errors scrolled into view, UID validation/uppercase,
  show/hide password, caps-lock hint, large captcha input, double-submit
  prevention, Enter flow, autofocus, WebForms viewstate/hidden fields,
  cookie jar across steps, LandingPage → StudentHome chain, 20s timeouts
  + one GET-only retry, 5-min pending TTL, encrypted upstream session,
  sliding refresh, SESSION_EXPIRED → login, logout clears session.
  Public-deployment guard: real login refused on Vercel production.
- Live ASPX parsers reused/adapted: home/notifications/queries/mentor,
  attendance, timetable, profile, accounts/fees/receipts, results,
  internship NOC. Collegia-style tools: attendance predictor,
  Today view, CGPA calculator/analytics, manual mode, offline cache.
- Verified: build green; synthetic login-error classification tests pass
  (6/6) + WebForms field parsing; unauthenticated curl: /login 200 with
  viewport meta, captcha GET real-mode, missing-UID/password errors,
  /dashboard 307 → login, APIs 401, captcha image 410 without pending.
  No credentials or captcha were submitted to students.cuchd.in.
