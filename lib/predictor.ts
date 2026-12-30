/** Predictive attendance + grade math, shared by API routes and client pages.
 * Pure functions, no I/O. Attendance counts use present/total lectures.
 *   can miss x more  <=>  p/(t+x) >= r   <=>   x <= p/r - t
 *   must attend y    <=>  (p+y)/(t+y) >= r <=>  y >= (r*t - p)/(1 - r)
 */
export type AttendanceSubject = {
  code: string; subject: string; attended: number; total: number;
  dutyLeave?: number; faculty?: string;
};
export type Prediction = {
  code: string; subject: string; attended: number; total: number;
  percent: number; status: "safe" | "warning" | "danger";
  canMiss: number; mustAttend: number | null; // null = unreachable (100% target)
};
const EPS = 1e-9;
export const round1 = (n: number) => Math.round(n * 10) / 10;
export const round2 = (n: number) => Math.round(n * 100) / 100;

export function predict(attended: number, total: number, targetPct: number) {
  const p = Math.max(0, attended), t = Math.max(0, total);
  const r = Math.min(100, Math.max(1, targetPct)) / 100;
  const percent = t ? round1((p / t) * 100) : 0;
  const canMiss = t && p / t >= r - EPS ? Math.max(0, Math.floor(p / r - t + EPS)) : 0;
  let mustAttend: number | null;
  if (t && p / t >= r - EPS) mustAttend = 0;
  else if (r >= 1) mustAttend = null;
  else mustAttend = Math.max(0, Math.ceil((r * t - p) / (1 - r) - EPS));
  const status: Prediction["status"] =
    !t || percent < targetPct ? "danger" : canMiss <= 2 || percent < targetPct + 5 ? "warning" : "safe";
  return { percent, canMiss, mustAttend, status };
}

export function predictSubject(s: AttendanceSubject, targetPct: number): Prediction {
  return { code: s.code, subject: s.subject, attended: s.attended, total: s.total, ...predict(s.attended, s.total, targetPct) };
}

export function predictAll(subjects: AttendanceSubject[], targetPct: number) {
  const attended = subjects.reduce((a, s) => a + s.attended, 0);
  const total = subjects.reduce((a, s) => a + s.total, 0);
  return {
    target: targetPct,
    overall: { attended, total, ...predict(attended, total, targetPct) },
    subjects: subjects.map(s => predictSubject(s, targetPct)),
  };
}

/** What-if: percent after missing / attending the next n classes. */
export function whatIf(attended: number, total: number, missNext: number, attendNext: number) {
  const afterMiss = total + missNext ? round1((attended / (total + missNext)) * 100) : 0;
  const afterAttend = total + attendNext ? round1(((attended + attendNext) / (total + attendNext)) * 100) : 0;
  return { afterMiss, afterAttend };
}

/** Grade points (10-point scale used by most Indian universities). */
export const GRADE_POINTS: Record<string, number> = {
  "O": 10, "A+": 10, "A": 9, "B+": 8, "B": 7, "C+": 6, "C": 5, "D": 4, "F": 0,
};
export const GRADES = Object.keys(GRADE_POINTS);

export function sgpa(rows: { credits: number; grade: string }[]) {
  const credits = rows.reduce((a, r) => a + (Number(r.credits) || 0), 0);
  if (!credits) return { sgpa: 0, credits: 0 };
  const points = rows.reduce((a, r) => a + (Number(r.credits) || 0) * (GRADE_POINTS[r.grade] ?? 0), 0);
  return { sgpa: round2(points / credits), credits };
}

/** Required SGPA next semester to reach a target CGPA. */
export function requiredSgpa(currentCgpa: number, creditsDone: number, targetCgpa: number, nextCredits: number) {
  if (!nextCredits) return null;
  return round2((targetCgpa * (creditsDone + nextCredits) - currentCgpa * creditsDone) / nextCredits);
}
