import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { mvvAllText, parseMalinivijayavarttika } from "./malinivijayavarttika";

const md = readFileSync("content/source/malinivijayavarttika-1-visarga-edition.md", "utf8");
const parsed = parseMalinivijayavarttika(md);
const verses = parsed.divisions.flatMap((d) => d.sections.flatMap((s) => s.verses));
const flat = (s: string) => s.replace(/[*\s]+/g, "");

describe("Mālinīvijayavārttika Kāṇḍa I, Visarga translation", () => {
  it("reads 1,132 verses in 52 divisions and 125 sections: 1.1–1.1135, without the three the print lacks", () => {
    expect(parsed.divisions).toHaveLength(52);
    expect(parsed.divisions.reduce((a, d) => a + d.sections.length, 0)).toBe(125);
    expect(verses).toHaveLength(1132);
    expect(verses[0].n).toBe(1);
    expect(verses.at(-1)!.n).toBe(1135);
    expect(verses.some((v) => v.n >= 594 && v.n <= 596)).toBe(false);
  });
  it("reads the sigla, the colophon, the corrections register and the open questions", () => {
    expect(parsed.sigla.map((s) => s[0])).toEqual(["M", "Kfn", "S", "em.", "conj."]);
    expect(parsed.colophon.devanagari).toMatch(/^इति श्रीमन्महामाहेश्वर/);
    expect(parsed.corrections.items.length).toBe(95);
    expect(parsed.questions.length).toBe(105);
  });
  it("keeps 160 apparatus entries, each in its own verse, with every kind and status", () => {
    const app = verses.flatMap((v) => v.apparatus);
    expect(app).toHaveLength(160);
    expect(new Set(app.map((a) => a.kind))).toEqual(new Set(["variant", "construal", "crux", "division", "kfn-adopted"]));
    expect(app.filter((a) => a.status === "open").length).toBe(60);
    expect(app.flatMap((a) => a.renderings).some((r) => r.status === "alternative" && r.basis === "M S")).toBe(true);
    for (const v of verses) for (const a of v.apparatus) expect(a.segment).toBe(`mvv.1.${v.n}`);
  });
  it("checks the Sanskrit: lemmas, corrections and the Devanāgarī against the IAST", () => {
    // what remains is sandhi at a lemma's edge, a correction made up of several fragments, or a lacuna
    expect(parsed.report.lemmasNotFound).toEqual(["mvv.1.159-a1", "mvv.1.212-a1", "mvv.1.609-a1", "mvv.1.662-a1", "mvv.1.808-a1"]);
    expect(parsed.report.correctionsNotFound.length).toBeLessThanOrEqual(7);
    expect(parsed.report.devanagariMismatch).toEqual(["1.351", "1.620"]);
  });
  it("holds every paragraph of the document, unchanged, and nothing else", () => {
    const held = new Set(mvvAllText(parsed).map(flat));
    const heads = new Set([flat(parsed.title), ...parsed.divisions.flatMap((d) => [flat(d.title), ...d.sections.map((s) => flat(s.title))])]);
    const FENCE = "`".repeat(3);
    const stripped = md.replace(new RegExp(`${FENCE}yaml\\n[\\s\\S]*?${FENCE}`, "g"), "");
    for (const raw of stripped.split(/\n{2,}/)) {
      const t = raw.trim().replace(/^- /, "");
      if (!t || /^#{1,3} /.test(t) || /^\*\*(1\.\d+|Notes\.|Apparatus\*\*)/.test(t) || /^\|/.test(t) || /^Visarga translation ·/.test(t)) {
        // a verse number, a "Notes." label, an apparatus label, a table row, a heading, the status line
        if (/^\*\*Notes\.\*\*\s*\S/.test(t)) expect(held.has(flat(t.replace(/^\*\*Notes\.\*\*\s*/, ""))), `not held: ${t.slice(0, 60)}`).toBe(true);
        continue;
      }
      expect(held.has(flat(t)) || heads.has(flat(t)), `not held: ${t.slice(0, 60)}`).toBe(true);
    }
  });
});
