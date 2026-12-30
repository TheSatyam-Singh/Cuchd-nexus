import { requireSession, json } from "@/lib/api";
import { internshipNocData } from "@/lib/data";
export const dynamic = "force-dynamic";

/**
 * GET: Internship NOC prefill + dropdown options + existing applications.
 * In real (local/private) mode this is fetched and parsed live from
 * students.cuchd.in/frmStudentInternshipNOC.aspx using the signed-in
 * account owner's own upstream session; otherwise live CU data only.
 * Responses are tagged source:"real".
 */
export async function GET() {
  const { session, error } = await requireSession();
  if (error) return error;
  return internshipNocData(session!);
}

/**
 * POST: local draft only. Nothing is ever posted to the real portal
 * from here — real NOC submission would be a consequential upstream action
 * and stays disabled until explicitly enabled by the account owner.
 */
export async function POST(req: Request) {
  const { session, error } = await requireSession();
  if (error) return error;
  const body = await req.json().catch(() => ({}));
  const reference = "DRAFT-NOC-" + Date.now().toString().slice(-6);
  return json({
    ok: true, draft: true, submittedToPortal: false,
    source: "real",
    reference, received: Object.keys(body),
    message: `Saved as a local draft only — nothing was submitted to students.cuchd.in. Reference: ${reference}`,
  });
}
