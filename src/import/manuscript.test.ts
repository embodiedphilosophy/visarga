import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { isVerse, parseManuscript, plain, type Block } from "./manuscript";

const md = readFileSync("content/source/manuscript.md", "utf8");
const m = parseManuscript(md);
const strip = (s: string) => s.replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\*([^*]+)\*/g, "$1");
const textOf = (b: Block) => (isVerse(b) ? b.verse.map(plain).join(" / ") : plain(b));

describe("structure", () => {
  it("has 20 sūtras in 5 movements, in order, each with every field", () => {
    expect(m.sutras.map((s) => s.n)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
    expect(m.movements.map((x) => x.sutras)).toEqual([[1, 4], [5, 8], [9, 12], [13, 16], [17, 20]]);
    for (const s of m.sutras) {
      expect(s.transliteration.length).toBeGreaterThan(5);
      expect(s.rendering.length).toBeGreaterThan(0);
      expect(s.reading.length).toBeGreaterThan(0);
      expect(s.loci.length).toBeGreaterThan(0);
      expect(s.commentary.length).toBeGreaterThan(0);
    }
    expect(m.sutras.map((s) => s.movement)).toEqual([...Array(4).fill(1), ...Array(4).fill(2), ...Array(4).fill(3), ...Array(4).fill(4), ...Array(4).fill(5)]);
  });
  it("keeps the quoted verses in the commentaries where the manuscript has them", () => {
    const counts = m.sutras.map((s) => s.commentary.filter(isVerse).length);
    expect(counts).toEqual([1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 4, 0, 0]);
  });
  it("reads the invocation, the opening, the closing verses and the glossary", () => {
    expect(m.invocation.transliteration).toBe("namaḥ śivāya satataṃ pañca-kṛtya-vidhāyine | / cid-ānanda-ghana-svātma-paramārtha-avabhāsine ||");
    expect(plain(m.invocation.translation)).toMatch(/^Salutation, ever, to Śiva/);
    expect(m.opening.verse2.sanskrit).toHaveLength(2);
    expect(m.opening.verse2.english).toHaveLength(2);
    expect(plain(m.opening.intro)).toMatch(/^There are some — tender-minded/);
    expect(m.closing.verses).toHaveLength(2);
    expect(m.closing.verses.map((v) => v.length)).toEqual([4, 4]);
    expect(plain(m.closing.complete)).toBe("This Pratyabhijñāhṛdaya is complete.");
    expect(m.glossary.length).toBe(md.split("\n").filter((l, i, a) => l.startsWith("**") && a.slice(0, i).some((x) => x === "## Glossary") && !a.slice(0, i).some((x) => x === "## A Map of the Twenty")).length);
    expect(m.abbreviations).toHaveLength(9);
  });
  it("keeps the unpublished pieces on the record", () => {
    expect(m.unpublished.map((u) => u.heading)).toEqual(["A Turning Inward", "Closing", "A Catena of Primary Loci", "A Practitioner’s Appendix", "A Map of the Twenty"]);
  });
});

describe("the English is not reworded", () => {
  it("gives back each sūtra's transliteration exactly as written", () => {
    const fromMd = [...md.matchAll(/^\*\*Transliteration:\*\* (.*)$/gm)].map((x) => x[1]);
    expect(m.sutras.map((s) => s.transliteration)).toEqual(fromMd);
  });
  it("gives back every paragraph of every sūtra, with only the emphasis marks removed", () => {
    const body = md.split(/^### Sūtra \d+$/m).slice(1).map((chunk) => chunk.split(/^## /m)[0]);
    const expected: string[] = [];
    for (const chunk of body) {
      for (const l of chunk.split("\n")) {
        const t = l.trim();
        if (!t || /^\*\*(Transliteration|Rendering|Reading|Loci|Commentary):\*\*$/.test(t)) continue;
        expected.push(strip(t.replace(/^\*\*(Transliteration|Rendering|Loci):\*\* /, "").replace(/^\[verse\] /, "")));
      }
    }
    const got: string[] = [];
    for (const s of m.sutras) {
      got.push(s.transliteration, plain(s.rendering), ...s.reading.map(plain), plain(s.loci), ...s.commentary.map(textOf));
    }
    expect(got).toEqual(expected);
  });
  it("leaves no markdown markers in any text", () => {
    const every: string[] = [];
    for (const s of m.sutras) every.push(plain(s.rendering), ...s.reading.map(plain), plain(s.loci), ...s.commentary.map(textOf));
    for (const g of m.glossary) every.push(g.term, plain(g.definition));
    for (const sec of m.introduction) every.push(...sec.blocks.map(plain));
    for (const t of every) expect(t).not.toMatch(/\*|\[verse\]/);
  });
  it("splits quoted verses into lines without breaking their emphasis", () => {
    const v14 = m.sutras[13].commentary.filter(isVerse)[0];
    expect(isVerse(v14) && v14.verse.map(plain)).toEqual([
      "“All beings, including Brahma, Indra, and Viṣṇu,",
      "abide consuming — hence I worship you, O Lord, you who are the universe.”",
    ]);
    expect(isVerse(v14) && v14.verse.every((l) => l.every((r) => r.em))).toBe(true);
  });
  it("is NFC", () => {
    expect(md.normalize("NFC")).toBe(md);
  });
});
