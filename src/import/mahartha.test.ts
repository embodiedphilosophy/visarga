import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { allText, parseMahartha } from "./mahartha";

const md = readFileSync("content/source/maharthamanjari-visarga-edition.md", "utf8");
const parsed = parseMahartha(md);
const norm = (s: string) => s.replace(/\*+/g, "").replace(/\s+/g, " ").trim();

describe("Mahārthamañjarī, Visarga Edition", () => {
  it("has the editor's structure: 71 verses, the opening, a Parimala on every verse, the closing", () => {
    expect(parsed.verses.map((v) => v.n)).toEqual(Array.from({ length: 71 }, (_, i) => i + 1));
    expect(Object.keys(parsed.parimala).map(Number).sort((a, b) => a - b)).toEqual(Array.from({ length: 71 }, (_, i) => i + 1));
    expect(parsed.opening.units.filter((u) => u.kind === "opening")).toHaveLength(13);
    expect(parsed.opening.units.filter((u) => u.kind === "para").map((u) => u.n)).toEqual([1, 2, 3]);
    expect(parsed.closing.units.at(-1)!.n).toBe(454);
  });
  it("numbers the Parimala paragraphs 1 to 454 without a gap or a repeat", () => {
    const ns = [...parsed.opening.units, ...Array.from({ length: 71 }, (_, i) => parsed.parimala[i + 1]).flatMap((p) => p.units), ...parsed.closing.units].filter((u) => u.kind === "para").map((u) => u.n);
    expect(ns).toEqual(Array.from({ length: 454 }, (_, i) => i + 1));
  });
  it("records the KSTS Prakrit, its absence, and the concordance with TSS", () => {
    expect(parsed.verses.filter((v) => v.prakrit)).toHaveLength(65);
    expect(parsed.verses[0]).toMatchObject({ gatha: 1, pages: "pp. 5–6" });
    expect(parsed.verses[35]).toMatchObject({ n: 36, gatha: 41 });
    expect(parsed.verses[46]).toMatchObject({ n: 47, gatha: null, prakrit: null });
    expect(parsed.verses[28].prakritNote).toMatch(/missing from the scan/);
    expect(parsed.concordance.rows.length).toBe(7);
  });
  it("holds every paragraph of the edition, unchanged, and nothing else", () => {
    const expected: string[] = [];
    for (const raw of md.split(/\n{2,}/)) {
      const t = raw.trim();
      if (!t || /^#{1,3} /.test(t) || t.startsWith("|")) continue;
      expected.push(norm(t.replace(/^-\s+/, "").replace(/^\*\*Note\.\*\*\s*/, "")));
    }
    expect([...allText(parsed).map(norm)].sort()).toEqual([...expected].sort());
  });
  it("checks every Devanāgarī block against its IAST; only the source's own typo remains", () => {
    // ¶71's IAST has "drṣṭyā" where its Devanāgarī, correctly, has dṛṣṭyā: a typing error in the e-text, kept as given
    expect(parsed.report.devanagariMismatch).toEqual(["¶71"]);
    expect(parsed.report.prakritMismatch).toEqual([]);
  });
});
