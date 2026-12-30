import { requireSession, json } from "@/lib/api";
import { attendanceData } from "@/lib/data";
import { predictAll, whatIf } from "@/lib/predictor";
export const dynamic = "force-dynamic";

/** Predictive attendance computed from the attendance payload
 * (live CU data only.
 * Query: ?target=75 (50–95), optional &miss=3&attend=5 for what-if. */
export async function GET(req: Request) {
  const { session, error } = await requireSession();
  if (error) return error;
  const url = new URL(req.url);
  const target = Math.min(95, Math.max(50, Number(url.searchParams.get("target")) || 75));
  const miss = Math.max(0, Number(url.searchParams.get("miss")) || 0);
  const attend = Math.max(0, Number(url.searchParams.get("attend")) || 0);

  const res = await attendanceData(session!);
  if (!res.ok) return res; // SESSION_EXPIRED / upstream errors pass through
  const att = await res.json();
  const subjects = (att.subjects || []).map((s: any) => ({
    code: s.code, subject: s.subject, attended: s.attended, total: s.total,
  }));
  const result = predictAll(subjects, target);
  return json({
    source: att.source || "real",
    ...result,
    whatIf: { missNext: miss, attendNext: attend, ...whatIf(result.overall.attended, result.overall.total, miss, attend) },
  });
}
