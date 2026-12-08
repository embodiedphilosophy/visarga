"use client";

import { useEffect, useSyncExternalStore } from "react";

/**
 * The reader's settings, remembered in this browser and shared by every control that shows or changes them
 * (the settings panel, the Sanskrit buttons above a verse, the layout toggle).
 */
export interface Prefs {
  /** Hide the Devanāgarī / the transliteration. */
  hideD: boolean;
  hideI: boolean;
  /** Source text beside the translation (wide screens). */
  facing: boolean;
  /** Mark, in the Sanskrit, the words the apparatus has something to say about. */
  readings: boolean;
  /** Text size: 0 normal, 1 large, 2 larger. */
  size: 0 | 1 | 2;
}

export const DEFAULT_PREFS: Prefs = { hideD: false, hideI: false, facing: false, readings: false, size: 0 };
/** The two presets: reading is the plain page; study is everything on. */
export const PRESETS: Record<"reading" | "study", Partial<Prefs>> = {
  reading: { readings: false, facing: false, hideD: false, hideI: false },
  study: { readings: true, facing: true, hideD: false, hideI: false },
};

const KEY = "visarga:prefs";
const LEGACY_SOURCE = "visarga-source-hidden";
const LEGACY_FACING = "visarga:facing";
const EVENT = "visarga:prefs";

let cache: Prefs | null = null;

function read(): Prefs {
  const p: Prefs = { ...DEFAULT_PREFS };
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) Object.assign(p, JSON.parse(raw) as Partial<Prefs>);
    else {
      // the two settings this replaces
      const s = JSON.parse(localStorage.getItem(LEGACY_SOURCE) ?? "{}") as { d?: boolean; i?: boolean };
      p.hideD = !!s.d;
      p.hideI = !!s.i;
      p.facing = localStorage.getItem(LEGACY_FACING) === "1";
    }
  } catch {
    /* storage can be blocked: the settings still work for this page */
  }
  if (![0, 1, 2].includes(p.size)) p.size = 0;
  return p;
}

const get = (): Prefs => (cache ??= read());

export function setPrefs(patch: Partial<Prefs>) {
  cache = { ...get(), ...patch };
  try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch { /* ignore */ }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void) {
  const on = () => { cache = null; cb(); };
  const own = () => cb();
  window.addEventListener(EVENT, own);
  window.addEventListener("storage", on);
  return () => { window.removeEventListener(EVENT, own); window.removeEventListener("storage", on); };
}

export const usePrefs = (): Prefs => useSyncExternalStore(subscribe, get, () => DEFAULT_PREFS);

/** True when the settings are exactly a preset. */
export const matchesPreset = (p: Prefs, name: keyof typeof PRESETS) => (Object.entries(PRESETS[name]) as [keyof Prefs, unknown][]).every(([k, v]) => p[k] === v);

/** Put the settings on <html>, where the style sheet reads them: the one place the page is told how to look. */
export function useApplyPrefs(): Prefs {
  const p = usePrefs();
  useEffect(() => {
    const d = document.documentElement.dataset;
    d.hideDeva = p.hideD ? "1" : "0";
    d.hideIast = p.hideI ? "1" : "0";
    d.facing = p.facing ? "1" : "0";
    d.readings = p.readings ? "1" : "0";
    d.size = String(p.size);
  }, [p.hideD, p.hideI, p.facing, p.readings, p.size]);
  return p;
}
