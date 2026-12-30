"use client";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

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
      const text = successText || d.message || "Saved as local draft. Reference: " + (d.reference || "—"); setMsg({ ok: true, text }); toast.success(text);
      form.reset();
    } catch (err) {
      const text = err instanceof Error ? err.message : "Something went wrong."; setMsg({ ok: false, text }); toast.error(text);
    } finally { setBusy(false); }
  }
  return (
    <form onSubmit={onSubmit} noValidate={false}>
      {msg && <Alert variant={msg.ok ? "default" : "destructive"} role={msg.ok ? "status" : "alert"} className="mb-4"><AlertDescription>{msg.text}</AlertDescription></Alert>}
      {fields.map(f => (
        <div className="grid gap-2 mb-4" key={f.name}>
          <Label htmlFor={`f-${f.name}`}>{f.label}{f.required ? " *" : ""}</Label>
          {f.type === "select" ? (
            <select className="flex h-9 w-full items-center justify-between whitespace-nowrap rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50" id={`f-${f.name}`} name={f.name} required={f.required} defaultValue={f.defaultValue || ""}>
              <option value="" disabled>Select…</option>
              {(f.options || []).map(o => <option key={o} value={o}>{o}</option>)}
            </select>
          ) : f.type === "textarea" ? (
            <Textarea id={`f-${f.name}`} name={f.name} required={f.required} defaultValue={f.defaultValue} />
          ) : f.type === "radio" ? (
            <div className="flex flex-wrap gap-4 text-sm" role="radiogroup" aria-label={f.label}>
              {(f.options || []).map(o => (
                <Label key={o}><input className="h-4 w-4 accent-foreground" type="radio" name={f.name} value={o} required={f.required} defaultChecked={f.defaultValue === o} />{o}</Label>
              ))}
            </div>
          ) : (
            <Input id={`f-${f.name}`} name={f.name} type={f.type || "text"} required={f.required}
              readOnly={f.readOnly} defaultValue={f.defaultValue} accept={f.accept} />
          )}
          {f.hint && <p className="text-muted-foreground text-sm" style={{ margin: "5px 0 0" }}>{f.hint}</p>}
        </div>
      ))}
      <div className="flex items-center gap-3 flex-wrap">
        <Button type="submit" disabled={busy}>{busy ? "Submitting…" : submitLabel}</Button>
        <Button type="reset" variant="outline" disabled={busy}>Reset</Button>
      </div>
      <p className="text-muted-foreground text-sm" style={{ marginTop: 12 }}>Local draft only — nothing is sent to the real portal.</p>
    </form>
  );
}
