"use client";
import { useState } from "react";
import { loadPennAction, loadRegistryAction, mergeWorksAction } from "../../app/editions/admin/actions";

export function AdminLoader() {
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  async function run(fn: () => Promise<void>) {
    setBusy(true); setMsg("");
    try { await fn(); } catch (e) { setMsg(`Stopped: ${e instanceof Error ? e.message : "something went wrong"}. You can press the button again; it carries on safely.`); }
    setBusy(false);
  }
  return (
    <div>
      <p><button type="button" className="btn btn-indigo" disabled={busy} onClick={() => run(async () => { const n = await loadRegistryAction(); setMsg(`${n} repositories loaded.`); })}>1. Load the repositories</button></p>
      <p><button type="button" className="btn btn-indigo" disabled={busy} onClick={() => run(async () => {
        let at = 0, added = 0;
        for (;;) {
          const p = await loadPennAction(at);
          at = p.next; added += p.added;
          setMsg(`Penn: ${at} of ${p.total} records read, ${added} Sanskrit manuscripts added…`);
          if (p.done) { setMsg(`Done. ${added} Sanskrit manuscripts from Penn are in the catalogue.`); break; }
        }
      })}>2. Load Penn&rsquo;s Sanskrit manuscripts</button></p>
      <p><button type="button" className="btn btn-indigo" disabled={busy} onClick={() => run(async () => { const n = await mergeWorksAction(); setMsg(n ? `${n} duplicate works were merged into the works they repeat.` : "No duplicate works found.") })}>3. Merge duplicate works</button></p>
      <p role="status" aria-live="polite">{busy && !msg ? "Working…" : msg}</p>
    </div>
  );
}
