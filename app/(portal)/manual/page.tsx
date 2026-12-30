"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { PageHead } from "@/components/chrome";
import { PredictorPanel } from "@/components/predictor-ui";
import { GRADES } from "@/lib/predictor";
import {
  DAYS, emptyManual, loadManual, saveManual, manualAttendance, uid,
  type ManualData, type ManualSlot,
} from "@/lib/manual";

type DraftRow = { day: string; start: string; end: string; subject: string; room: string };
const blankDraft = (): DraftRow => ({ day: "Monday", start: "09:00", end: "10:00", subject: "", room: "" });

export default function ManualPage() {
  const [data, setData] = useState<ManualData>(emptyManual());
  const [loaded, setLoaded] = useState(false);
  const [subjectName, setSubjectName] = useState("");
  const [subjectCode, setSubjectCode] = useState("");
  const [slot, setSlot] = useState({ subjectId: "", day: "Monday", start: "09:00", end: "10:00", room: "", faculty: "" });
  const [markDate, setMarkDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [grade, setGrade] = useState({ subject: "", credits: 4, grade: "A", semester: 5 });
  const [photoUrl, setPhotoUrl] = useState("");
  const [draft, setDraft] = useState<DraftRow[]>([blankDraft(), blankDraft(), blankDraft()]);
  const [notice, setNotice] = useState("");
  const importRef = useRef<HTMLInputElement>(null);

  useEffect(() => { setData(loadManual()); setLoaded(true); }, []);
  useEffect(() => { if (loaded) saveManual(data); }, [data, loaded]);
  const attendance = useMemo(() => manualAttendance(data), [data]);
  const subjectNameOf = (id: string) => data.subjects.find(s => s.id === id)?.name || "Class";

  function addSubject() {
    if (!subjectName.trim()) return;
    const s = { id: uid(), name: subjectName.trim(), code: subjectCode.trim() };
    setData(d => ({ ...d, subjects: [...d.subjects, s] }));
    setSubjectName(""); setSubjectCode("");
  }
  function ensureSubject(name: string, d: ManualData): { d: ManualData; id: string } {
    const found = d.subjects.find(s => s.name.toLowerCase() === name.trim().toLowerCase());
    if (found) return { d, id: found.id };
    const s = { id: uid(), name: name.trim(), code: "" };
    return { d: { ...d, subjects: [...d.subjects, s] }, id: s.id };
  }
  function addSlot() {
    if (!slot.subjectId) { setNotice("Add a subject first, then add timetable slots for it."); return; }
    setData(d => ({ ...d, slots: [...d.slots, { id: uid(), ...slot }] }));
    setNotice("Slot added — it now drives your Today view.");
  }
  function mark(subjectId: string, status: "present" | "absent") {
    setData(d => ({ ...d, marks: [...d.marks, { id: uid(), subjectId, date: markDate, status }] }));
  }
  function undoMark(subjectId: string) {
    setData(d => {
      const idx = [...d.marks].reverse().findIndex(m => m.subjectId === subjectId);
      if (idx < 0) return d;
      const marks = [...d.marks]; marks.splice(marks.length - 1 - idx, 1);
      return { ...d, marks };
    });
  }
  function saveDraft() {
    const rows = draft.filter(r => r.subject.trim());
    if (!rows.length) { setNotice("Fill at least one row from your photo, then save."); return; }
    setData(d => {
      let next = d; const newSlots: ManualSlot[] = [];
      for (const r of rows) {
        const res = ensureSubject(r.subject, next); next = res.d;
        newSlots.push({ id: uid(), subjectId: res.id, day: r.day, start: r.start, end: r.end, room: r.room, faculty: "" });
      }
      return { ...next, slots: [...next.slots, ...newSlots] };
    });
    setDraft([blankDraft(), blankDraft(), blankDraft()]);
    setNotice(`${rows.length} slot(s) saved to your manual timetable.`);
  }
  function exportJson() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "cu-manual-data.json"; a.click();
    URL.revokeObjectURL(a.href);
  }
  function importJson(file: File) {
    file.text().then(t => {
      try {
        const parsed = JSON.parse(t);
        const next: ManualData = {
          subjects: parsed.subjects || [], slots: parsed.slots || [],
          marks: parsed.marks || [], grades: parsed.grades || [],
        };
        setData(next); setNotice("Manual data imported.");
      } catch { setNotice("That file is not valid manual-data JSON."); }
    });
  }

  return (<>
    <PageHead title="Manual Mode" sub="Your own timetable, attendance and grades — stored only on this device, works fully offline." />
    {notice && <div className="success" role="status">{notice}</div>}

    <div className="grid c2 mb">
      <div className="card">
        <h2>Subjects</h2>
        <div className="row wrap">
          <input className="inline-input" placeholder="Subject name" value={subjectName} style={{ flex: 2, minWidth: 140 }}
            onChange={e => setSubjectName(e.target.value)} aria-label="Subject name" />
          <input className="inline-input" placeholder="Code (optional)" value={subjectCode} style={{ flex: 1, minWidth: 100 }}
            onChange={e => setSubjectCode(e.target.value)} aria-label="Subject code" />
          <button type="button" className="btn primary" onClick={addSubject}>Add</button>
        </div>
        {data.subjects.length === 0 && <p className="muted small">No subjects yet — add your first one above.</p>}
        {data.subjects.map(s => (
          <div className="row spread" key={s.id} style={{ padding: "8px 0", borderBottom: "1px solid var(--border)" }}>
            <span><strong>{s.name}</strong> {s.code && <span className="muted small">{s.code}</span>}</span>
            <button type="button" className="btn" aria-label={`Remove ${s.name}`}
              onClick={() => setData(d => ({ ...d, subjects: d.subjects.filter(x => x.id !== s.id), slots: d.slots.filter(x => x.subjectId !== s.id), marks: d.marks.filter(x => x.subjectId !== s.id) }))}>Remove</button>
          </div>
        ))}
      </div>

      <div className="card">
        <h2>Add timetable slot</h2>
        <div className="field"><label htmlFor="slotSubject">Subject</label>
          <select id="slotSubject" value={slot.subjectId} onChange={e => setSlot({ ...slot, subjectId: e.target.value })}>
            <option value="">Select subject…</option>
            {data.subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select></div>
        <div className="grid c2">
          <div className="field"><label htmlFor="slotDay">Day</label>
            <select id="slotDay" value={slot.day} onChange={e => setSlot({ ...slot, day: e.target.value })}>
              {DAYS.map(d => <option key={d}>{d}</option>)}
            </select></div>
          <div className="field"><label htmlFor="slotRoom">Room</label>
            <input id="slotRoom" value={slot.room} onChange={e => setSlot({ ...slot, room: e.target.value })} placeholder="B-204" /></div>
          <div className="field"><label htmlFor="slotStart">Start</label>
            <input id="slotStart" type="time" value={slot.start} onChange={e => setSlot({ ...slot, start: e.target.value })} /></div>
          <div className="field"><label htmlFor="slotEnd">End</label>
            <input id="slotEnd" type="time" value={slot.end} onChange={e => setSlot({ ...slot, end: e.target.value })} /></div>
        </div>
        <div className="field"><label htmlFor="slotFaculty">Faculty (optional)</label>
          <input id="slotFaculty" value={slot.faculty} onChange={e => setSlot({ ...slot, faculty: e.target.value })} /></div>
        <button type="button" className="btn primary" onClick={addSlot}>Add slot</button>
        <p className="muted small" style={{ marginBottom: 0 }}>{data.slots.length} slot(s) saved — they drive the Today view.</p>
      </div>
    </div>

    <div className="card mb">
      <h2>Your week</h2>
      <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))" }}>
        {DAYS.slice(0, 6).map(day => (
          <div key={day}>
            <div className="stat-label" style={{ marginBottom: 8 }}>{day}</div>
            {data.slots.filter(s => s.day === day).sort((a, b) => a.start.localeCompare(b.start)).map(s => (
              <div className="slot" key={s.id}>
                <div className="muted small">{s.start}–{s.end}</div>
                <strong>{subjectNameOf(s.subjectId)}</strong>
                <div className="muted small">{s.room}{s.faculty ? ` · ${s.faculty}` : ""}</div>
                <button type="button" className="btn" style={{ marginTop: 6, height: 30 }}
                  onClick={() => setData(d => ({ ...d, slots: d.slots.filter(x => x.id !== s.id) }))}>Delete</button>
              </div>
            ))}
            {data.slots.filter(s => s.day === day).length === 0 && <p className="muted small">—</p>}
          </div>
        ))}
      </div>
    </div>

    <div className="card mb">
      <h2>Timetable photo — assisted entry</h2>
      <p className="muted small">Upload a photo of your timetable and type each class into the grid while looking at it.
        This is guided manual entry — there is no automatic text recognition, so nothing is misread silently.
        The photo stays on your device and is never uploaded.</p>
      <div className="field">
        <label htmlFor="ttPhoto">Timetable photo</label>
        <input id="ttPhoto" type="file" accept="image/*"
          onChange={e => { const f = e.target.files?.[0]; if (f) setPhotoUrl(URL.createObjectURL(f)); }} />
      </div>
      {photoUrl && <img src={photoUrl} alt="Your uploaded timetable" className="tt-photo" />}
      {draft.map((r, i) => (
        <div className="row wrap" key={i} style={{ marginBottom: 10 }}>
          <select aria-label="Day" className="inline-input" value={r.day} style={{ width: 130 }}
            onChange={e => setDraft(draft.map((x, j) => j === i ? { ...x, day: e.target.value } : x))}>
            {DAYS.map(d => <option key={d}>{d}</option>)}
          </select>
          <input aria-label="Start" type="time" className="inline-input" value={r.start} style={{ width: 120 }}
            onChange={e => setDraft(draft.map((x, j) => j === i ? { ...x, start: e.target.value } : x))} />
          <input aria-label="End" type="time" className="inline-input" value={r.end} style={{ width: 120 }}
            onChange={e => setDraft(draft.map((x, j) => j === i ? { ...x, end: e.target.value } : x))} />
          <input aria-label="Subject" placeholder="Subject (from photo)" className="inline-input" value={r.subject} style={{ flex: 2, minWidth: 140 }}
            onChange={e => setDraft(draft.map((x, j) => j === i ? { ...x, subject: e.target.value } : x))} />
          <input aria-label="Room" placeholder="Room" className="inline-input" value={r.room} style={{ width: 100 }}
            onChange={e => setDraft(draft.map((x, j) => j === i ? { ...x, room: e.target.value } : x))} />
          <button type="button" className="btn" aria-label="Remove row" onClick={() => setDraft(draft.filter((_, j) => j !== i))}>×</button>
        </div>
      ))}
      <div className="row wrap">
        <button type="button" className="btn" onClick={() => setDraft([...draft, blankDraft()])}>+ Add row</button>
        <button type="button" className="btn primary" onClick={saveDraft}>Save rows to my timetable</button>
      </div>
    </div>

    <div className="card mb">
      <h2>Mark attendance</h2>
      <div className="field" style={{ maxWidth: 220 }}>
        <label htmlFor="markDate">Date</label>
        <input id="markDate" type="date" value={markDate} onChange={e => setMarkDate(e.target.value)} />
      </div>
      {data.subjects.length === 0 && <p className="muted" style={{ margin: 0 }}>Add subjects first.</p>}
      {attendance.map((a, i) => {
        const s = data.subjects[i];
        return (
          <div className="row spread wrap" key={s.id} style={{ padding: "10px 0", borderBottom: "1px solid var(--border)" }}>
            <span><strong>{a.subject}</strong> <span className="muted small">{a.attended}/{a.total} present{a.total ? ` · ${Math.round((a.attended / a.total) * 1000) / 10}%` : ""}</span></span>
            <span className="row">
              <button type="button" className="btn" onClick={() => mark(s.id, "present")}>✓ Present</button>
              <button type="button" className="btn" onClick={() => mark(s.id, "absent")}>✗ Absent</button>
              <button type="button" className="btn" onClick={() => undoMark(s.id)}>Undo</button>
            </span>
          </div>
        );
      })}
    </div>

    <h2>Prediction on your manual data</h2>
    <div className="mb"><PredictorPanel subjects={attendance.filter(a => a.total > 0)} /></div>

    <div className="grid c2">
      <div className="card">
        <h2>Manual grades</h2>
        <div className="row wrap">
          <input className="inline-input" placeholder="Subject" value={grade.subject} style={{ flex: 2, minWidth: 130 }} aria-label="Grade subject"
            onChange={e => setGrade({ ...grade, subject: e.target.value })} />
          <input className="inline-input" type="number" min={0} max={10} value={grade.credits} style={{ width: 76 }} aria-label="Credits"
            onChange={e => setGrade({ ...grade, credits: Number(e.target.value) })} />
          <select className="inline-input" value={grade.grade} style={{ width: 84 }} aria-label="Grade"
            onChange={e => setGrade({ ...grade, grade: e.target.value })}>
            {GRADES.map(g => <option key={g}>{g}</option>)}
          </select>
          <input className="inline-input" type="number" min={1} max={12} value={grade.semester} style={{ width: 76 }} aria-label="Semester"
            onChange={e => setGrade({ ...grade, semester: Number(e.target.value) })} />
          <button type="button" className="btn primary" onClick={() => {
            if (!grade.subject.trim()) return;
            setData(d => ({ ...d, grades: [...d.grades, { id: uid(), ...grade, subject: grade.subject.trim() }] }));
            setGrade({ ...grade, subject: "" });
          }}>Add</button>
        </div>
        {data.grades.map(g => (
          <div className="row spread" key={g.id} style={{ padding: "8px 0", borderBottom: "1px solid var(--border)" }}>
            <span>{g.subject} <span className="muted small">Sem {g.semester} · {g.credits} credits</span></span>
            <span className="row"><span className="badge blue">{g.grade}</span>
              <button type="button" className="btn" onClick={() => setData(d => ({ ...d, grades: d.grades.filter(x => x.id !== g.id) }))}>×</button></span>
          </div>
        ))}
        <p className="muted small" style={{ marginBottom: 0 }}>These feed the calculator on the Grades &amp; CGPA page.</p>
      </div>

      <div className="card">
        <h2>Your data, your device</h2>
        <p className="muted small">Manual subjects, timetable, attendance marks and grades live in this browser's
          localStorage only — nothing is sent to a server, and everything works offline.
          Export a JSON backup before switching devices or clearing browser data.</p>
        <div className="row wrap">
          <button type="button" className="btn" onClick={exportJson}>Export JSON</button>
          <button type="button" className="btn" onClick={() => importRef.current?.click()}>Import JSON</button>
          <input ref={importRef} type="file" accept="application/json" className="sr-only" aria-label="Import manual data JSON"
            onChange={e => { const f = e.target.files?.[0]; if (f) importJson(f); e.target.value = ""; }} />
          <button type="button" className="btn" onClick={() => { setData(emptyManual()); setNotice("Manual data cleared from this device."); }}>Clear all</button>
        </div>
        <p className="muted small" style={{ marginBottom: 0 }}>
          {data.subjects.length} subjects · {data.slots.length} slots · {data.marks.length} attendance marks · {data.grades.length} grades
        </p>
      </div>
    </div>
  </>);
}
