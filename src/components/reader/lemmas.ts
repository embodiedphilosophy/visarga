/** Finding the words of a verse that the apparatus has an entry for, so the reader can mark them. */

export interface LemmaEntry { id: string; lemma: string; status: string }
export type Piece = string | { text: string; entry: LemmaEntry };

/** Keep only letters and combining marks, lower-cased, remembering where each kept character came from. */
function squash(s: string): { flat: string; at: number[] } {
  let flat = "";
  const at: number[] = [];
  const chars = Array.from(s);
  let pos = 0;
  for (const ch of chars) {
    if (/[\p{L}\p{M}]/u.test(ch)) {
      const low = ch.toLowerCase();
      for (let k = 0; k < low.length; k++) { flat += low[k]; at.push(pos); }
    }
    pos += ch.length;
  }
  return { flat, at };
}

/**
 * Split a line of transliteration into plain text and marked lemmas. Each entry is marked at its first occurrence;
 * an entry whose lemma is not found (a sandhi change, a gap) or that would overlap an earlier mark is left out of the text
 * (it is still listed in the Readings tab). The line's own characters are never changed.
 */
export function markLemmas(line: string, entries: LemmaEntry[]): Piece[] {
  const { flat, at } = squash(line);
  const spans: { from: number; to: number; entry: LemmaEntry }[] = [];
  for (const entry of entries) {
    const needle = squash(entry.lemma).flat;
    if (needle.length < 2) continue;
    const i = flat.indexOf(needle);
    if (i < 0) continue;
    const from = at[i];
    const to = at[i + needle.length - 1] + 1;
    if (spans.some((s) => from < s.to && to > s.from)) continue;
    spans.push({ from, to, entry });
  }
  spans.sort((a, b) => a.from - b.from);
  const out: Piece[] = [];
  let cur = 0;
  for (const s of spans) {
    if (s.from > cur) out.push(line.slice(cur, s.from));
    out.push({ text: line.slice(s.from, s.to), entry: s.entry });
    cur = s.to;
  }
  if (cur < line.length) out.push(line.slice(cur));
  return out;
}

/**
 * Where a typed verse number goes. "v. 12", "12", "2.12" and "3.1.4" (with en-dash or spaces) are all understood:
 * an exact key wins, else the one key that ends in ".input"; otherwise nothing (several matches are not guessed).
 */
export function resolveKey(input: string, keys: string[]): string | null {
  const q = input.toLowerCase().replace(/^(v\.?|verse|sutra|sūtra)\s*/, "").replace(/[–—]/g, "-").replace(/[\s]+/g, "").replace(/,/g, ".");
  if (!q) return null;
  const mu = /^(?:mu|māṇḍūkya|mandukya|upaniṣad|upanisad)\.?(\d+)$/.exec(q);
  if (mu && keys.includes(`mu.${mu[1]}`)) return `mu.${mu[1]}`;
  if (keys.includes(q)) return q;
  const tail = keys.filter((k) => k.endsWith(`.${q}`));
  return tail.length === 1 ? tail[0] : null;
}
