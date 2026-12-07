"use client";

import { useEffect, useRef, useState } from "react";
import { matchesPreset, PRESETS, setPrefs, useApplyPrefs } from "./prefs";

/** One panel for how the page reads: a Reading or Study preset, and each setting on its own. */
export function ReaderSettings() {
  const p = useApplyPrefs();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("mousedown", onDown); };
  }, [open]);

  const reading = matchesPreset(p, "reading");
  const study = matchesPreset(p, "study");
  return (
    <span className="rset" ref={box}>
      <button type="button" className="rset__btn" aria-expanded={open} aria-controls="rset-panel" onClick={() => setOpen(!open)}>
        Reading settings{study ? " · Study" : reading ? "" : " · custom"}
      </button>
      {open && (
        <div className="rset__panel" id="rset-panel" role="group" aria-label="Reading settings">
          <p className="eye">Mode</p>
          <div className="rset__row" role="group" aria-label="Mode">
            <button type="button" aria-pressed={reading} onClick={() => setPrefs(PRESETS.reading)}>Reading</button>
            <button type="button" aria-pressed={study} onClick={() => setPrefs(PRESETS.study)}>Study</button>
          </div>
          <p className="meta">Reading is the plain page. Study marks the readings in the Sanskrit and sets the source beside the translation. Change any of them below.</p>
          <p className="eye">Sanskrit</p>
          <label className="rset__check"><input type="checkbox" checked={!p.hideD} onChange={() => setPrefs({ hideD: !p.hideD })} /> Devanāgarī</label>
          <label className="rset__check"><input type="checkbox" checked={!p.hideI} onChange={() => setPrefs({ hideI: !p.hideI })} /> Transliteration (IAST)</label>
          <label className="rset__check"><input type="checkbox" checked={p.readings} onChange={() => setPrefs({ readings: !p.readings })} /> Mark the readings in the Sanskrit</label>
          <p className="eye">Layout</p>
          <div className="rset__row rset__row--layout" role="group" aria-label="Layout">
            <button type="button" aria-pressed={!p.facing} onClick={() => setPrefs({ facing: false })}>Stacked</button>
            <button type="button" aria-pressed={p.facing} onClick={() => setPrefs({ facing: true })}>Facing</button>
          </div>
          <p className="meta rset__wide">Facing needs a wide screen.</p>
          <p className="eye">Text size</p>
          <div className="rset__row" role="group" aria-label="Text size">
            {(["Normal", "Large", "Larger"] as const).map((l, i) => (
              <button key={l} type="button" aria-pressed={p.size === i} onClick={() => setPrefs({ size: i as 0 | 1 | 2 })}>{l}</button>
            ))}
          </div>
        </div>
      )}
    </span>
  );
}
