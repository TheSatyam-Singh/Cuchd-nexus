"use client";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { Button } from "@/components/ui/button";

/**
 * Result Type selector mirroring result.aspx. Only the Final result is
 * fetched (live from the portal in local real mode, empty until signed in);
 * choosing another type says so instead of pretending it loaded.
 */
export function ResultControls({ live = false, types = ["Final", "Session"] }: { live?: boolean; types?: string[] }) {
  const options = types.length ? types : ["Final", "Session"];
  const [type, setType] = useState(options.find(t => /^final$/i.test(t)) || options[0]);
  const [shown, setShown] = useState(type);
  const isFinal = /^final$/i.test(shown);
  return (
    <div className="rounded-xl border bg-card text-card-foreground shadow p-6 mb-4 flex items-center gap-3 flex-wrap" style={{ alignItems: "flex-end" }}>
      <div className="grid gap-2 mb-4" style={{ margin: 0, minWidth: 200 }}>
        <Label htmlFor="result-type">Result Type</Label>
        <select className="flex h-9 w-full items-center justify-between whitespace-nowrap rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50" id="result-type" value={type} onChange={e => setType(e.target.value)}>
          {options.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>
      <Button type="button" onClick={() => setShown(type)}>Show</Button>
      <Button type="button" variant="outline" onClick={() => window.print()}>Print</Button>
      <span className="text-muted-foreground text-sm" role="status">
        {isFinal
          ? `Showing Final result (${live ? "live from students.cuchd.in" : "not loaded — sign in"})`
          : `${shown} result is not fetched here yet — showing the Final result below. Open it on students.cuchd.in.`}
      </span>
    </div>
  );
}
