# CU Nexus — Features

## 2026-12-30 — Initial build
- New project (Next.js App Router + TypeScript) with an original
  Facebook-inspired design language: #1877F2 blue, #F0F2F5 canvas,
  white rounded cards, top navbar (logo/search/center tabs/icons/avatar),
  left sidebar with circular icon chips (all 25 CU sections + submenus,
  collapsible), center feed, right rail (shortcuts + live notices +
  quick links), stories quick-link circles, post-style notice cards,
  reaction stat chips, dark mode #18191A/#242526, mobile bottom tab bar,
  responsive desktop/tablet/mobile, skeleton loaders, hover states.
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
  internship NOC. Collegia-style tools restyled: attendance predictor,
  Today view, CGPA calculator/analytics, manual mode, offline cache.
- Verified: build green; synthetic login-error classification tests pass
  (6/6) + WebForms field parsing; unauthenticated curl: /login 200 with
  viewport meta, captcha GET real-mode, missing-UID/password errors,
  /dashboard 307 → login, APIs 401, captcha image 410 without pending.
  No credentials or captcha were submitted to students.cuchd.in.
