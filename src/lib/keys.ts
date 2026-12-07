import { HEART } from "./heart";
import { RASA, rasaSections } from "./rasa";
import { MM, mmVerses } from "./mahartha";
import { SN, snKarikas } from "./spanda";
import { SD, sdParas } from "./samdoha";
import { VN, vnSutras } from "./vatulanatha";
import { SIDDHI, isSiddhi, siddhiItems } from "./siddhi";
import { NB, nbSutras } from "./nyayabindu";
import { NS, nsKeys } from "./nyayasutra";
import { abSectionKeys } from "./abhinava";
import { VK, vkKeys } from "./vakyapadiya";
import { MVV, mvvKeys } from "./malinivijayavarttika";
import { GK, gkKeys } from "./gaudapadiya";
import { YS, ysKeys } from "./yogasutra";
import { PT, ptKeys } from "./paratrimsikavivarana";
import { KT, ktKeys } from "./kiranatantra";

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

/* ── Keys ───────────────────────────────────────────────────────────── */

export const FRONT_BACK: Record<string, { front: string[]; back: string[] }> = {
  [HEART]: { front: ["about", "opening"], back: ["closing", "afterword", "revisions", "glossary"] },
  [RASA]: { front: ["note", "introduction"], back: [] },
  [MM]: { front: ["about", "opening"], back: ["closing"] },
  [SN]: { front: ["about", "opening"], back: ["epilogue"] },
  [SD]: { front: ["about", "root", "opening"], back: ["closing"] },
  [VN]: { front: ["about", "opening"], back: ["colophon"] },
  [NB]: { front: ["about", "opening"], back: ["closing"] },
  [NS]: { front: ["about", "instalments"], back: [] },
  [VK]: { front: ["about", "about-ii", "about-iii"], back: ["colophon", "colophon-ii", "colophon-iii"] },
  [MVV]: { front: ["about"], back: ["colophon", "colophon-ii", "corrections", "questions", "glossary", "index"] },
  [GK]: { front: ["about"], back: ["instalments", "questions", "decisions"] },
  [YS]: { front: ["about", "mangala"], back: ["notes"] },
  [PT]: { front: ["about"], back: ["apparatus"] },
  [KT]: { front: ["about"], back: ["glossary"] },
  ...Object.fromEntries(SIDDHI.map((slug) => [slug, { front: ["about", "opening"], back: ["closing"] }])),
};

export const LIVE_SLUGS: string[] = [HEART, RASA, MM, SN, SD, VN, ...SIDDHI, NB, NS, VK, MVV, GK, YS, PT, KT];

function segmentKeys(slug: string): string[] {
  if (slug === HEART) return range(1, 20).map(String);
  if (slug === RASA) return [...abSectionKeys(), ...rasaSections().map((s) => String(s.n))];
  if (slug === MM) return mmVerses().map((v) => String(v.n));
  if (slug === SN) return snKarikas().map((s) => `${s.section}.${s.n}`);
  if (slug === SD) return sdParas().map((u) => String(u.n));
  if (slug === VN) return vnSutras().map((s) => String(s.n));
  if (isSiddhi(slug)) return siddhiItems(slug).map((i) => String(i.key));
  if (slug === NB) return nbSutras().map((u) => u.key!);
  if (slug === NS) return nsKeys();
  if (slug === VK) return vkKeys();
  if (slug === MVV) return mvvKeys();
  if (slug === GK) return gkKeys();
  if (slug === YS) return ysKeys();
  if (slug === PT) return ptKeys();
  if (slug === KT) return ktKeys();
  return [];
}

/** Every page key of a text, in reading order: front matter, segments, back matter. */
export function pageKeys(slug: string): string[] {
  const fb = FRONT_BACK[slug];
  if (!fb) return [];
  return [...fb.front.map((k) => `front/${k}`), ...segmentKeys(slug), ...fb.back.map((k) => `back/${k}`)];
}

/** Keys used before the standard layout, mapped to the standard ones. */
export const LEGACY: Record<string, Record<string, string>> = {
  [HEART]: { opening: "front/opening" },
  [RASA]: { introduction: "front/introduction" },
  [MM]: { opening: "front/opening", closing: "back/closing" },
  [SN]: { opening: "front/opening", epilogue: "back/epilogue" },
};
export const canonicalKey = (slug: string, key: string): string | null => {
  const k = LEGACY[slug]?.[key] ?? key;
  return pageKeys(slug).includes(k) ? k : null;
};


/** The standard key back to the one the page builders used before the standard layout. */
export const legacyKey = (slug: string, key: string): string => {
  for (const [old, canon] of Object.entries(LEGACY[slug] ?? {})) if (canon === key) return old;
  return key;
};
