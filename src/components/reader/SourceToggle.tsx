"use client";

import { useEffect, useState, type ReactNode } from "react";

const KEY = "visarga-source-hidden";

function apply(d: boolean, i: boolean) {
  document.documentElement.dataset.hideDeva = d ? "1" : "0";
  document.documentElement.dataset.hideIast = i ? "1" : "0";
}

/**
 * Clear controls to hide the Devanāgarī, the transliteration or both, remembered in this browser.
 * They act on the whole page (through attributes on <html>), so one set of controls serves every
 * verse on a reading page.
 */
export function SourceControls() {
  const [hideD, setHideD] = useState(false);
  const [hideI, setHideI] = useState(false);
  useEffect(() => {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) ?? "{}") as { d?: boolean; i?: boolean };
      setHideD(!!v.d);
      setHideI(!!v.i);
      apply(!!v.d, !!v.i);
    } catch {
      /* storage can be blocked: the controls still work for this page */
    }
  }, []);
  const save = (d: boolean, i: boolean) => {
    setHideD(d);
    setHideI(i);
    apply(d, i);
    try { localStorage.setItem(KEY, JSON.stringify({ d, i })); } catch { /* ignore */ }
  };
  const both = hideD && hideI;
  return (
    <div className="src-controls" role="group" aria-label="Sanskrit display">
      <button type="button" className="src-controls__btn" aria-pressed={hideD} onClick={() => save(!hideD, hideI)}>{hideD ? "Show" : "Hide"} Devanāgarī</button>
      <button type="button" className="src-controls__btn" aria-pressed={hideI} onClick={() => save(hideD, !hideI)}>{hideI ? "Show" : "Hide"} transliteration (IAST)</button>
      <button type="button" className="src-controls__btn" aria-pressed={both} onClick={() => save(!both, !both)}>{both ? "Show both" : "Hide both"}</button>
    </div>
  );
}

/** The source in its two scripts, with the controls above it unless the page carries them once elsewhere. */
export function SourceToggle({ deva, iast, controls = true }: { deva: ReactNode; iast: ReactNode; controls?: boolean }) {
  return (
    <>
      {controls && <SourceControls />}
      <div className="src-deva">{deva}</div>
      <div className="src-iast">{iast}</div>
    </>
  );
}
