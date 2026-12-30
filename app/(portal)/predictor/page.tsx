"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { PageHead } from "@/components/chrome";
import { PredictorPanel } from "@/components/predictor-ui";
import { OfflineBanner, fetchCached } from "@/components/offline";
import type { AttendanceSubject } from "@/lib/predictor";

export default function PredictorPage() {
  const [subjects, setSubjects] = useState<AttendanceSubject[] | null>(null);
  const [source, setSource] = useState("real");
  const [stale, setStale] = useState(false);
  const [at, setAt] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchCached<any>("attendance", "/api/attendance")
      .then(({ data, stale, at }) => {
        setSubjects((data.subjects || []).map((s: any) => ({ code: s.code, subject: s.subject, attended: s.attended, total: s.total, dutyLeave: s.dutyLeave })));
        setSource(data.source || "real"); setStale(stale); setAt(at);
      })
      .catch(() => setError("Could not load attendance. Check your connection and try again."));
  }, []);

  return (<>
    <PageHead title="Attendance Predictor" sub="How many classes you can miss — and how many you must attend — to stay at your target." />
    <OfflineBanner stale={stale} at={at} />
    {error && <div className="mb-4 rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive" role="alert">{error}</div>}
    {!subjects && !error && <div className="rounded-xl border bg-card text-card-foreground shadow p-6"><p className="text-muted-foreground" style={{ margin: 0 }}>Loading attendance…</p></div>}
    {subjects && <>
      <p className="text-muted-foreground text-sm mb-4">Source: live portal data · Prefer your own numbers? Use Manual Mode — prediction works there too, fully offline.</p>
      <PredictorPanel subjects={subjects} />
    </>}
  </>);
}
