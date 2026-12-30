"use client";
import { useState } from "react";

export type FormField = {
  name: string; label: string;
  type?: "text" | "email" | "tel" | "date" | "select" | "textarea" | "radio" | "file" | "number";
  options?: string[]; required?: boolean; readOnly?: boolean; defaultValue?: string; accept?: string; hint?: string;
};

/** Portal form: validates client-side, saves a local draft via its endpoint.
 *  Nothing is submitted to the real portal. */
export function PortalForm({ fields, endpoint, submitLabel = "Submit", successText }: {
  fields: FormField[]; endpoint: string; submitLabel?: string; successText?: string;
}) {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const payload: Record<string, unknown> = {};
    for (const f of fields) {
      if (f.type === "file") {
        const file = fd.get(f.name) as File | null;
        if (file && file.size > 0) {
          if (file.size > 200 * 1024) { setMsg({ ok: false, text: `${f.label} must be at most 200KB.` }); return; }
          if (!/(pdf|jpe?g|png)$/i.test(file.name)) { setMsg({ ok: false, text: `${f.label} must be a PDF, JPG or PNG file.` }); return; }
          payload[f.name] = { fileName: file.name, sizeKB: Math.round(file.size / 1024) };
        }
      } else {
        payload[f.name] = String(fd.get(f.name) ?? "");
      }
    }
    setBusy(true); setMsg(null);
    try {
      const r = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || `Request failed (${r.status})`);
      setMsg({ ok: true, text: successText || d.message || "Saved as local draft. Reference: " + (d.reference || "—") });
      form.reset();
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : "Something went wrong." });
    } finally { setBusy(false); }
  }
  return (
    <form onSubmit={onSubmit} noValidate={false}>
      {msg && <div className={msg.ok ? "success" : "error"} role={msg.ok ? "status" : "alert"}>{msg.text}</div>}
      {fields.map(f => (
        <div className="field" key={f.name}>
          <label htmlFor={`f-${f.name}`}>{f.label}{f.required ? " *" : ""}</label>
          {f.type === "select" ? (
            <select id={`f-${f.name}`} name={f.name} required={f.required} defaultValue={f.defaultValue || ""}>
              <option value="" disabled>Select…</option>
              {(f.options || []).map(o => <option key={o} value={o}>{o}</option>)}
            </select>
          ) : f.type === "textarea" ? (
            <textarea id={`f-${f.name}`} name={f.name} required={f.required} defaultValue={f.defaultValue} />
          ) : f.type === "radio" ? (
            <div className="radio-row" role="radiogroup" aria-label={f.label}>
              {(f.options || []).map(o => (
                <label key={o}><input type="radio" name={f.name} value={o} required={f.required} defaultChecked={f.defaultValue === o} />{o}</label>
              ))}
            </div>
          ) : (
            <input id={`f-${f.name}`} name={f.name} type={f.type || "text"} required={f.required}
              readOnly={f.readOnly} defaultValue={f.defaultValue} accept={f.accept} />
          )}
          {f.hint && <p className="muted small" style={{ margin: "5px 0 0" }}>{f.hint}</p>}
        </div>
      ))}
      <div className="row wrap">
        <button className="btn primary" type="submit" disabled={busy}>{busy ? "Submitting…" : submitLabel}</button>
        <button className="btn" type="reset" disabled={busy}>Reset</button>
      </div>
      <p className="muted small" style={{ marginTop: 12 }}>Local draft only — nothing is sent to the real portal.</p>
    </form>
  );
}
