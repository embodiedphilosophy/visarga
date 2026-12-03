"use client";

import { useEffect, useState, type ReactNode } from "react";

const KEY = "visarga-source-hidden";

/** Clear controls to hide the Devanāgarī, the transliteration or both, remembered in this browser. */
export function SourceToggle({ deva, iast }: { deva: ReactNode; iast: ReactNode }) {
  const [hideD, setHideD] = useState(false);
  const [hideI, setHideI] = useState(false);
  useEffect(() => {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) ?? "{}") as { d?: boolean; i?: boolean };
      setHideD(!!v.d);
      setHideI(!!v.i);
    } catch {
      /* storage can be blocked: the controls still work for this page */
    }
  }, []);
  const save = (d: boolean, i: boolean) => {
    setHideD(d);
    setHideI(i);
    try { localStorage.setItem(KEY, JSON.stringify({ d, i })); } catch { /* ignore */ }
  };
  const both = hideD && hideI;
  return (
    <>
      <div className="src-controls" role="group" aria-label="Sanskrit display">
        <button type="button" className="src-controls__btn" aria-pressed={hideD} onClick={() => save(!hideD, hideI)}>{hideD ? "Show" : "Hide"} Devanāgarī</button>
        <button type="button" className="src-controls__btn" aria-pressed={hideI} onClick={() => save(hideD, !hideI)}>{hideI ? "Show" : "Hide"} transliteration (IAST)</button>
        <button type="button" className="src-controls__btn" aria-pressed={both} onClick={() => save(!both, !both)}>{both ? "Show both" : "Hide both"}</button>
      </div>
      {!hideD && deva}
      {!hideI && iast}
    </>
  );
}
