import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { allText, parseNyayabindu } from "./nyayabindu";
import { parseVariants } from "../lib/nyayabindu";

const md = readFileSync("content/source/nyayabindu-visarga-edition.md", "utf8");
const parsed = parseNyayabindu(md);
const flat = (s: string) => s.replace(/[*\s]+/g, "");

describe("Nyāyabindu with Dharmottara's Ṭīkā, Visarga translation", () => {
  it("has the three chapters' 233 sūtras in order, and the verse units", () => {
    expect(parsed.sutras).toHaveLength(233);
    const per = (c: string) => parsed.sutras.filter((s) => s.key!.startsWith(`${c}.`)).length;
    expect([per("1"), per("2"), per("3")]).toEqual([20, 50, 163]);
    expect(parsed.opening.label).toMatch(/^Dharmottara's opening verse/);
    expect(parsed.closing.map((u) => u.label.replace(/ · .*/, ""))).toEqual(["Dharmottara's closing verse", "Verse on the extent of the work"]);
    expect(parsed.sutras.every((s) => s.verses.length === 1)).toBe(true);
  });
  it("gives each sūtra's commentary in passages with Devanāgarī, IAST and English", () => {
    const s = parsed.sutras[0];
    expect(s.passages[0].label).toMatch(/^§1 /);
    expect(s.passages.length).toBeGreaterThan(8);
    for (const u of parsed.sutras) for (const p of u.passages) { expect(p.devanagari).not.toBe(""); expect(p.en.length).toBeGreaterThan(0); }
    expect(parsed.report.passages).toBe(424);
    expect(parsed.opening.lead?.title).toMatch(/^Chapter I, sūtra 1/);
  });
  it("reads variants of the form 'ka x for y' and keeps the rest as remarks", () => {
    const r = parseVariants(["ka *samyagjñānapūrvikā sarvetyādinā* for *samyagjñānapūrviketyādinā*. kha omits *ca* in *abhrāntatvaṃ ca*. ka, kha *varṇātmakam*, adopted here, for the print's *dharmātmakam*."]);
    expect(r.variants).toEqual([{ sigla: ["ka"], reading: "samyagjñānapūrvikā sarvetyādinā", lemma: "samyagjñānapūrviketyādinā" }]);
    expect(r.remarks).toHaveLength(2);
    expect(parsed.report.variantLines).toBe(207);
  });
  it("holds every paragraph of the document, unchanged, and nothing else", () => {
    const expected: string[] = [];
    const firstUnit = md.indexOf("\n### ");
    md.split(/\n{2,}/).forEach((raw) => {
      const t = raw.trim();
      if (!t || /^#{1,3} /.test(t) || t.startsWith("|")) return;
      const inUnits = md.indexOf(raw) > firstUnit;
      if (inUnits && (/^\*\*[^*].*\*\*$/s.test(t))) return; // the labels of passages and "Dharmottara"
      expected.push(flat(t.replace(/^(?:>|-)\s+/, "").replace(/^\*Note:\*\s*/, "").replace(/^\*Variants:\*\s*/, "")));
    });
    expect([...allText(parsed).map(flat)].sort()).toEqual([...expected].sort());
  });
  it("checks every Devanāgarī block against its IAST; one spelling of the source differs", () => {
    // §16 of 1.20: the IAST writes vyāvṛttyāsārūpyaṃ as vyāvṛttyasārūpyaṃ (sandhi), the Devanāgarī keeps the long ā
    expect(parsed.report.devanagariMismatch).toEqual(["Sūtra 1.20 §16 · Establisher and established"]);
  });
});
