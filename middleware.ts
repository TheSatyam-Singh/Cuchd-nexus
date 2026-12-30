
import { NextResponse, type NextRequest } from "next/server";
// Protect portal pages: no session cookie -> /login. Signature/expiry are
// fully verified server-side by the API routes (lib/auth.ts).
const PROTECTED = ["/dashboard", "/attendance", "/timetable", "/results", "/fees", "/notices", "/profile", "/courses", "/exams", "/library", "/hostel", "/transport", "/settings", "/portal", "/queries", "/mentor", "/internship-noc", "/course-registration", "/grade-card", "/fee-payment", "/student-id-card", "/student-id", "/leave", "/srms", "/accounts-statement", "/predictor", "/today", "/cgpa", "/manual"];
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const hasSession = Boolean(req.cookies.get("cu_session")?.value);
  if (PROTECTED.some(p => pathname === p || pathname.startsWith(p + "/")) && !hasSession) {
    const url = req.nextUrl.clone(); url.pathname = "/login"; url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  if (pathname === "/login" && hasSession) {
    const url = req.nextUrl.clone(); url.pathname = "/dashboard"; url.search = "";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}
export const config = { matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"] };
