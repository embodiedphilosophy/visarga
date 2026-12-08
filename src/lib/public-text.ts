/**
 * What the public site leaves out of the editors' text, and nothing else. The source files and the
 * generated data are never changed; these filters run when a page is built, so a decision to put
 * something back is one line here.
 *
 *  - References to the "Tasting Together" handout, which the site does not have.
 *  - The closing "Catechism §§…" clause of a parallels line, for the same reason.
 */
import type { Para } from "../import/manuscript";

const HANDOUT = /Tasting Together/;

/** The translator's notes of a section, without any that point to the handout. Anchors stay in step. */
export function publicNotes(notes: string[], after: number[]): { text: string; after: number }[] {
  return notes.map((text, i) => ({ text, after: after[i] ?? notes.length })).filter((n) => !HANDOUT.test(n.text));
}

/** A description without the sentences that point to the handout. */
export function publicDescription(s: string): string {
  const kept = s.split(/(?<=[.?!])\s+/).filter((x) => !HANDOUT.test(x));
  return kept.join(" ").trim();
}

/** A parallels line without its closing "Catechism §§…" clause. */
export function publicLoci(p: Para): Para {
  const full = p.map((r) => r.t).join("");
  const at = full.indexOf("Catechism");
  if (at < 0) return p;
  let left = at;
  const out: Para = [];
  for (const r of p) {
    if (left <= 0) break;
    out.push(r.t.length <= left ? r : { ...r, t: r.t.slice(0, left) });
    left -= r.t.length;
  }
  const last = out[out.length - 1];
  if (last) {
    last.t = last.t.replace(/[\s;,]+$/, "");
    if (!/[.)]$/.test(last.t)) last.t += ".";
  }
  return out.filter((r) => r.t);
}
