/** Spelling-blind matching for Sanskrit: shared by the reader search and the manuscript Finder. */
import Sanscript from "@indic-transliteration/sanscript";

const SPECIAL: Record<string, string> = { ṛ: "r", ṝ: "r", ḷ: "l", ḹ: "l", ṅ: "n", ñ: "n", ṇ: "n", ṭ: "t", ḍ: "d", ś: "s", ṣ: "s", ḥ: "h", ṃ: "m", ṁ: "m", ā: "a", ī: "i", ū: "u" };

/** Lowercase, no diacritics, no hyphens, avagrahas, dandas or spaces between letters. Returns the folded text and, for each folded character, where it came from. */
export function foldWithMap(s: string): { folded: string; map: number[] } {
  let folded = "";
  const map: number[] = [];
  for (let i = 0; i < s.length; i++) {
    const ch = s[i].normalize("NFC").toLowerCase();
    let out = SPECIAL[ch] ?? ch;
    if (out.length === 1 && /[̀-ͯ]/.test(out)) continue;
    out = out.normalize("NFD").replace(/[̀-ͯ]/g, "");
    out = out.replace(/[^a-z0-9ऀ-ॿ]/g, "");
    for (const c of out) { folded += c; map.push(i); }
  }
  return { folded, map };
}
export const fold = (s: string) => foldWithMap(s).folded;

const DEVA = /[ऀ-ॿ]/;
/** A query in Devanāgarī becomes IAST first. */
export const toIast = (q: string) => (DEVA.test(q) ? Sanscript.t(q, "devanagari", "iast") : q);

/** The folded spellings a typed query might mean: as typed (IAST, plain, or Devanāgarī) and, when it looks like Harvard-Kyoto, read as that. */
export function queryForms(q: string): string[] {
  const forms = new Set<string>();
  const typed = toIast(q.trim());
  forms.add(fold(typed));
  if (!DEVA.test(q) && /[A-Z]|[zMH]/.test(q)) forms.add(fold(Sanscript.t(q.trim(), "hk", "iast")));
  forms.delete("");
  return [...forms];
}
