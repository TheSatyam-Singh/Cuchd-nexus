"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { PageHead } from "@/components/chrome";
import { OfflineBanner, fetchCached } from "@/components/offline";
import { DAYS, loadManual } from "@/lib/manual";

type Slot = { start: string; end: string; subject: string; room: string; faculty?: string };
type DaySlots = { day: string; slots: Slot[] };

const toMin = (t: string) => {
  const m = String(t).match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (!m) return null;
  let h = Number(m[1]) % 12;
  if (/pm/i.test(m[3] || "")) h += 12;
  if (!m[3] && Number(m[1]) >= 12) h = Number(m[1]);
  return h * 60 + Number(m[2]);
};
const fmtCountdown = (mins: number) =>
  mins < 60 ? `in ${Math.max(0, Math.round(mins))} min` : `in ${Math.floor(mins / 60)}h ${Math.round(mins % 60)}m`;

export default function TodayPage() {
  const [days, setDays] = useState<DaySlots[] | null>(null);
  const [source, setSource] = useState("real");
  const [stale, setStale] = useState(false);
  const [at, setAt] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [now, setNow] = useState(() => new Date());
  const todayName = DAYS[(now.getDay() + 6) % 7];
  const [selected, setSelected] = useState<string | null>(null);
  const day = selected || todayName;

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000);
    // Manual timetable (on-device) wins when the user has built one.
    const manual = loadManual();
    if (manual.slots.length) {
      const byDay: DaySlots[] = DAYS.map(d => ({
        day: d,
        slots: manual.slots.filter(s => s.day === d)
          .map(s => ({ start: s.start, end: s.end, subject: manual.subjects.find(x => x.id === s.subjectId)?.name || "Class", room: s.room, faculty: s.faculty }))
          .sort((a, b) => (toMin(a.start) ?? 0) - (toMin(b.start) ?? 0)),
      }));
      setDays(byDay); setSource("manual");
      return () => clearInterval(id);
    }
    fetchCached<any>("timetable", "/api/timetable")
      .then(({ data, stale, at }) => {
        setDays((data.days || []).map((d: any) => ({
          day: d.day,
          slots: (d.slots || []).map((s: any) => {
            const startMin = toMin(s.time);
            const endMin = s.end ? toMin(s.end) : startMin !== null ? startMin + 60 : null;
            return {
              start: s.time, subject: s.subject, room: s.room || "", faculty: s.faculty,
              end: s.end || (endMin !== null ? `${String(Math.floor(endMin / 60)).padStart(2, "0")}:${String(endMin % 60).padStart(2, "0")}` : ""),
            };
          }),
        })));
        setSource(data.source || "real"); setStale(stale); setAt(at);
      })
      .catch(() => setError("Could not load your timetable. Check your connection, or build one in Manual Mode."));
    return () => clearInterval(id);
  }, []);

  const nowMin = now.getHours() * 60 + now.getMinutes();
  const daySlots = useMemo(() => days?.find(d => d.day === day)?.slots || [], [days, day]);
  const isToday = day === todayName;
  const current = isToday ? daySlots.find(s => { const a = toMin(s.start), b = toMin(s.end); return a !== null && b !== null && nowMin >= a && nowMin < b; }) : undefined;
  const nextToday = (days?.find(d => d.day === todayName)?.slots || []).find(s => { const a = toMin(s.start); return a !== null && a > nowMin; });
  const tomorrowName = DAYS[(now.getDay()) % 7];
  const nextTomorrow = (days?.find(d => d.day === tomorrowName)?.slots || [])[0];

  return (<>
    <PageHead title="Today" sub={`${todayName} · ${now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })} · ${source === "manual" ? "your manual timetable" : source === "real" ? "live portal timetable" : "portal timetable (sign in to load)"}`} />
    <OfflineBanner stale={stale} at={at} />
    {error && <div className="error" role="alert">{error} <Link href="/manual" style={{ textDecoration: "underline" }}>Open Manual Mode</Link></div>}

    {days && (
      <div className="card mb" aria-live="polite">
        {current ? <>
          <div className="stat-label">Happening now</div>
          <div className="stat-value" style={{ fontSize: 24 }}>{current.subject}</div>
          <p className="muted" style={{ margin: 0 }}>{current.start}–{current.end}{current.room ? ` · ${current.room}` : ""}{current.faculty ? ` · ${current.faculty}` : ""}
            {toMin(current.end) !== null && <> · ends {fmtCountdown((toMin(current.end) as number) - nowMin)}</>}</p>
        </> : nextToday ? <>
          <div className="stat-label">Next class today</div>
          <div className="stat-value" style={{ fontSize: 24 }}>{nextToday.subject}</div>
          <p className="muted" style={{ margin: 0 }}>Starts {nextToday.start} ({fmtCountdown((toMin(nextToday.start) as number) - nowMin)}){nextToday.room ? ` · ${nextToday.room}` : ""}{nextToday.faculty ? ` · ${nextToday.faculty}` : ""}</p>
        </> : <>
          <div className="stat-label">No more classes today</div>
          <div className="stat-value" style={{ fontSize: 24 }}>{nextTomorrow ? `Tomorrow: ${nextTomorrow.subject}` : "Enjoy your day"}</div>
          {nextTomorrow && <p className="muted" style={{ margin: 0 }}>{tomorrowName} {nextTomorrow.start}{nextTomorrow.room ? ` · ${nextTomorrow.room}` : ""}</p>}
        </>}
      </div>
    )}

    <div className="day-picker" role="tablist" aria-label="Choose day">
      {DAYS.map(d => (
        <button key={d} type="button" role="tab" aria-selected={day === d}
          className={`btn${day === d ? " primary" : ""}`} onClick={() => setSelected(d)}>
          {d.slice(0, 3)}{d === todayName ? " •" : ""}
        </button>
      ))}
    </div>

    {!days && !error && <div className="card"><p className="muted" style={{ margin: 0 }}>Loading timetable…</p></div>}
    {days && (
      <div className="card">
        <h2>{day}{isToday && <span className="badge blue" style={{ marginLeft: 8 }}>Today</span>}</h2>
        {daySlots.length === 0 && <p className="muted" style={{ margin: 0 }}>No classes scheduled.</p>}
        {daySlots.map((s, i) => {
          const a = toMin(s.start), b = toMin(s.end);
          const live = isToday && a !== null && b !== null && nowMin >= a && nowMin < b;
          const done = isToday && b !== null && nowMin >= b;
          return (
            <div className={`slot${live ? " live" : ""}`} key={i} style={done ? { opacity: .55 } : undefined}>
              <div className="row spread wrap">
                <strong>{s.subject}</strong>
                {live && <span className="badge status-safe">● Live now</span>}
                {done && <span className="badge">Done</span>}
              </div>
              <div className="muted small">{s.start}{s.end ? `–${s.end}` : ""}{s.room ? ` · ${s.room}` : ""}{s.faculty ? ` · ${s.faculty}` : ""}</div>
            </div>
          );
        })}
        <p className="muted small" style={{ marginBottom: 0 }}>Full week: <Link href="/timetable" style={{ textDecoration: "underline" }}>weekly timetable</Link> · Build your own in <Link href="/manual" style={{ textDecoration: "underline" }}>Manual Mode</Link>.</p>
      </div>
    )}
  </>);
}
