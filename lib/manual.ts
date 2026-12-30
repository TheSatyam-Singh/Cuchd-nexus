/** Manual Mode data — stored ONLY in this device's localStorage.
 * Nothing here is sent to a server. Export/import is plain JSON the
 * user controls. */
export type ManualSubject = { id: string; name: string; code: string };
export type ManualSlot = { id: string; subjectId: string; day: string; start: string; end: string; room: string; faculty: string };
export type ManualMark = { id: string; subjectId: string; date: string; status: "present" | "absent" };
export type ManualGrade = { id: string; subject: string; credits: number; grade: string; semester: number };
export type ManualData = { subjects: ManualSubject[]; slots: ManualSlot[]; marks: ManualMark[]; grades: ManualGrade[] };

export const MANUAL_KEY = "cu-manual-v1";
export const emptyManual = (): ManualData => ({ subjects: [], slots: [], marks: [], grades: [] });
export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

export function loadManual(): ManualData {
  try {
    const raw = localStorage.getItem(MANUAL_KEY);
    if (!raw) return emptyManual();
    const d = JSON.parse(raw);
    return {
      subjects: Array.isArray(d.subjects) ? d.subjects : [],
      slots: Array.isArray(d.slots) ? d.slots : [],
      marks: Array.isArray(d.marks) ? d.marks : [],
      grades: Array.isArray(d.grades) ? d.grades : [],
    };
  } catch { return emptyManual(); }
}
export function saveManual(d: ManualData) {
  try { localStorage.setItem(MANUAL_KEY, JSON.stringify(d)); } catch {}
}

/** Attendance counts per manual subject, in predictor input shape. */
export function manualAttendance(d: ManualData) {
  return d.subjects.map(s => {
    const marks = d.marks.filter(m => m.subjectId === s.id);
    return {
      code: s.code || "—", subject: s.name,
      attended: marks.filter(m => m.status === "present").length,
      total: marks.length,
    };
  });
}
export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
