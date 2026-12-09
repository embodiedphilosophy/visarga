/** The apparatus: the edited text with its variants beneath, in negative or positive form, plus the checks before export and a TEI export. Built only from what the person chose. */
import type { Collation } from "./collate";
import { readingsAt } from "./collate";
import { needsChoice, progress, stateOf, type Choice } from "./readings";

export type Form = "negative" | "positive";
export interface Variant { text: string; sigla: string[] }
export interface Entry { position: number; label: string; lemma: string; supporting: string[]; variants: Variant[]; note: string }
export interface Checks { open: number; stale: number; noNote: number; ready: boolean }

const shown = (t: string, kind?: string) => (t === "—" ? "om." : kind === "add" ? `add. ${t.replace(/^\+ /, "")}` : t);

/** One entry per decided place: the lemma (the chosen reading), who supports it, and the other readings. */
export function entries(c: Collation, saved: Choice[]): Entry[] {
  const by = new Map(saved.map((s) => [s.position, s]));
  const out: Entry[] = [];
  for (const col of c.columns) {
    if (!needsChoice(col)) continue;
    const s = by.get(col.index);
    if (stateOf(col, s) !== "chosen" || !s) continue;
    const rs = readingsAt(col, true);
    const lemma = rs.find((r) => r.text === s.chosen)!;
    out.push({
      position: col.index, label: col.label === "+" ? `after ${Math.max(1, Number(c.columns[col.index + 1]?.label ?? c.stats.words))}` : col.label,
      lemma: s.chosen === "—" ? "om." : s.chosen, supporting: lemma.sigla,
      variants: rs.filter((r) => r !== lemma).map((r) => ({ text: shown(r.text, r.kind), sigla: r.sigla })),
      note: s.note,
    });
  }
  return out;
}

/** The line as printed: `lemma ] variant A B; variant C`. The positive form also names the witnesses that have the lemma. */
export function line(e: Entry, form: Form): string {
  const vs = e.variants.map((v) => `${v.text} ${v.sigla.join(" ")}`).join("; ");
  return form === "positive" ? `${e.lemma} ${e.supporting.join(" ")} ] ${vs}` : `${e.lemma} ] ${vs}`;
}

export function checks(c: Collation, saved: Choice[]): Checks {
  const p = progress(c, saved);
  const noNote = entries(c, saved).filter((e) => !e.note.trim()).length;
  return { open: p.open, stale: p.stale, noNote, ready: p.open === 0 && p.stale === 0 };
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const id = (s: string) => "w-" + s.replace(/[^A-Za-z0-9]/g, "_");

/** A TEI critical apparatus (parallel-segmentation method): the edited text with an <app> at each decided place. Orthographic variants are left out, as the design's house style puts them in the introduction. */
export function toTei(title: string, c: Collation, saved: Choice[], witnesses: { siglum: string; description: string }[]): string {
  const by = new Map(saved.map((s) => [s.position, s]));
  const body: string[] = [];
  for (const col of c.columns) {
    if (!needsChoice(col)) { if (col.base) body.push(esc(col.base)); continue; }
    const s = by.get(col.index);
    if (stateOf(col, s) !== "chosen" || !s) continue;
    const rs = readingsAt(col, true);
    const wit = (r: { sigla: string[] }) => r.sigla.map((x) => "#" + id(x)).join(" ");
    const lemma = rs.find((r) => r.text === s.chosen)!;
    const parts = [`<lem wit="${wit(lemma)}">${s.chosen === "—" ? "" : esc(s.chosen)}</lem>`];
    for (const r of rs) if (r !== lemma) parts.push(`<rdg wit="${wit(r)}">${r.text === "—" ? "" : esc(r.text)}</rdg>`);
    if (s.note.trim()) parts.push(`<note>${esc(s.note.trim())}</note>`);
    body.push(`<app>${parts.join("")}</app>`);
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<TEI xmlns="http://www.tei-c.org/ns/1.0" xml:lang="sa-Latn">
  <teiHeader>
    <fileDesc>
      <titleStmt><title>${esc(title)}</title></titleStmt>
      <publicationStmt><p>Made with Visarga Editions. The reading choices are the editor's own.</p></publicationStmt>
      <sourceDesc><listWit>
${witnesses.map((w) => `        <witness xml:id="${id(w.siglum)}"><abbr>${esc(w.siglum)}</abbr> ${esc(w.description)}</witness>`).join("\n")}
      </listWit></sourceDesc>
    </fileDesc>
  </teiHeader>
  <text><body><ab>${body.join(" ")}</ab></body></text>
</TEI>
`;
}
