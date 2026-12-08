"use client";

import type { ReactNode } from "react";
import { setPrefs, useApplyPrefs } from "./prefs";

/**
 * Clear controls to hide the Devanāgarī, the transliteration or both, remembered in this browser
 * (with the other reader settings). They act on the whole page (through attributes on <html>),
 * so one set of controls serves every verse on a reading page.
 */
export function SourceControls() {
  const { hideD, hideI } = useApplyPrefs();
  const both = hideD && hideI;
  return (
    <div className="src-controls" role="group" aria-label="Sanskrit display">
      <button type="button" className="src-controls__btn" aria-pressed={hideD} onClick={() => setPrefs({ hideD: !hideD })}>{hideD ? "Show" : "Hide"} Devanāgarī</button>
      <button type="button" className="src-controls__btn" aria-pressed={hideI} onClick={() => setPrefs({ hideI: !hideI })}>{hideI ? "Show" : "Hide"} transliteration (IAST)</button>
      <button type="button" className="src-controls__btn" aria-pressed={both} onClick={() => setPrefs({ hideD: !both, hideI: !both })}>{both ? "Show both" : "Hide both"}</button>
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
