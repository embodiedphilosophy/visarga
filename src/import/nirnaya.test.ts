import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { allNnText, devanagariMatchesDivided, parseNirnaya } from "./nirnaya";

const md = readFileSync("content/source/spandanirnaya-visarga-edition.md", "utf8");
const parsed = parseNirnaya(md);
/** Compare without asterisks, quote or bullet marks, or any spacing. */
const norm = (s: string) => s.replace(/\*+/g, "").replace(/\s+/g, "");

describe("Spandakārikā with the Nirṇaya, Visarga translation", () => {
  it("has eleven instalments and 51 verses in 83 quoted blocks of verses", () => {
    expect(parsed.instalments.map((i) => i.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    const karikas = parsed.sections.filter((s) => s.kind === "karika");
    const verseNums = karikas.flatMap((s) => s.preface.flatMap((e) => (e.kind === "quote" ? e.quote.verses : []))).map((v) => v.n);
    // 25 + 7 + 19 verses, numbered afresh in each niḥṣyanda
    expect(verseNums).toHaveLength(51);
    expect(verseNums.slice(0, 25)).toEqual(Array.from({ length: 25 }, (_, i) => i + 1));
    expect(verseNums.slice(25, 32)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(verseNums.slice(32)).toEqual(Array.from({ length: 19 }, (_, i) => i + 1));
  });
  it("numbers the commentary paragraphs continuously", () => {
    const ns = parsed.sections.flatMap((s) => s.units).map((u) => u.n).filter((n): n is number => n !== null);
    expect(ns[0]).toBe(1);
    for (let i = 1; i < ns.length; i++) expect(ns[i], `after §${ns[i - 1]}`).toBe(ns[i - 1] + 1);
    expect(ns.at(-1)).toBeGreaterThan(180);
  });
  it("matches each commentary section to the verses it covers", () => {
    const c = parsed.sections.find((s) => s.heading.startsWith("Spandanirṇaya on I.6–7"))!;
    expect(c.refs).toEqual(["1.6", "1.7"]);
    const k = parsed.sections.find((s) => s.heading.startsWith("Kārikās I.14–16"))!;
    expect(k.refs).toEqual(["1.14", "1.15", "1.16"]);
    expect(parsed.sections.find((s) => s.heading.startsWith("Kārikā III.19"))!.refs).toEqual(["3.19"]);
  });
  it("holds every paragraph of the document, in Sanskrit and English, and nothing else", () => {
    const expected: string[] = [];
    for (const raw of md.split(/\n{2,}/)) {
      const t = raw.trim();
      if (!t || /^#{1,3} /.test(t)) continue;
      let x = t.replace(/^(?:>|-)\s+/, "").replace(/^\*(?!\*)(.*)\*$/s, "$1");
      expected.push(norm(x));
    }
    const got = allNnText(parsed).map(norm);
    expect([...got].sort()).toEqual([...expected].sort());
  });
  it("checks every Devanāgarī block against its IAST, letter for letter once the word divisions are removed", () => {
    expect(parsed.report.devanagariMismatch).toEqual([]);
    expect(parsed.report.unitsWithoutTranslation).toEqual([]);
    expect(devanagariMatchesDivided("शमुपशान्त", "śam upa-śānta")).toBe(true);
    expect(devanagariMatchesDivided("शमुपशान्त", "śam upa-śānti")).toBe(false);
  });
});
