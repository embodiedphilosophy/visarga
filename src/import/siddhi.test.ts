import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { allText, parseSiddhi, SIDDHI_SLUGS } from "./siddhi";

const md = readFileSync("content/source/siddhitrayi-visarga-edition.md", "utf8");
const parsed = parseSiddhi(md);
const flat = (s: string) => s.replace(/[*\s]+/g, "");

describe("Siddhitrayī, Visarga translation", () => {
  it("makes three separate texts, each in order", () => {
    expect(parsed.texts.map((t) => t.slug)).toEqual([...SIDDHI_SLUGS]);
    const [aj, is, sa] = parsed.texts;
    expect(aj.items.map((i) => i.label)).toEqual(Array.from({ length: 27 }, (_, i) => `Kārikā ${i + 1}`));
    expect(is.items).toHaveLength(31);
    expect(is.items.filter((i) => i.label.startsWith("§")).map((i) => i.label)).toEqual(Array.from({ length: 15 }, (_, i) => `§${i + 1}`));
    expect(sa.items.map((i) => i.label).slice(0, 2)).toEqual(["Opening verses 1–2", "§1"]);
    expect(sa.items.filter((i) => i.label.startsWith("§"))).toHaveLength(9);
    for (const t of parsed.texts) {
      expect(t.items.map((i) => i.key)).toEqual(t.items.map((_, i) => i + 1));
      expect(t.front?.label).toBe("Title");
    }
  });
  it("puts the vṛtti of Ajaḍapramātṛsiddhi 10 to 27 back after kārikā 9, and gives Harabhaṭṭa's vṛtti to every kārikā", () => {
    const aj = parsed.texts[0];
    // kārikās 22 and 23 share one vṛtti, printed under 23
    expect(aj.items.filter((i) => i.vrtti.length === 0).map((i) => i.label)).toEqual(["Kārikā 22"]);
    expect(aj.items[22].vrttiLabel).toBe("**Vṛtti** on kārikās 22–23");
    expect(aj.items.every((i) => i.verses.length === 1)).toBe(true);
    expect(aj.items[9].verses[0].iast.join(" ")).toMatch(/^saivaṃ bhūtātmanā/);
    expect(aj.back.map((b) => b.label)).toEqual(["Colophons"]);
  });
  it("shows lacunae as […] and never fills them", () => {
    const k1 = parsed.texts[1].items[0];
    expect(k1.verses[0].iast.join(" ")).toContain("[…]");
    expect(k1.notes.length).toBeGreaterThan(0);
  });
  it("attaches each instalment's introduction to its first page", () => {
    const leads = parsed.texts.flatMap((t) => t.items.filter((i) => i.lead).map((i) => [t.slug, i.label]));
    expect(leads).toEqual([["ajadapramatrsiddhi", "Kārikā 1"], ["isvarasiddhi", "Kārikā 1"], ["isvarasiddhi", "§8"], ["isvarasiddhi", "§13"], ["sambandhasiddhi", "Opening verses 1–2"], ["sambandhasiddhi", "Kārikās 1–7"]]);
  });
  it("holds every paragraph of the document, unchanged, and nothing else", () => {
    const expected: string[] = [];
    let skip = false;
    for (const raw of md.split(/\n{2,}/)) {
      const t = raw.trim();
      if (!t) continue;
      if (/^## /.test(t)) { skip = /^## Status/.test(t); }
      if (/^#{1,3} /.test(t) || t.startsWith("|") || /^\*\*(Vṛtti\*\*$|§)/.test(t)) continue;
      if (skip) continue;
      expected.push(flat(t.replace(/^(?:>|-)\s+/, "").replace(/^\*Note:\s*/, "")));
    }
    // the Status section holds kārikās 10–27 of the first text: it is skipped only for its one sentence
    const statusBody = md.slice(md.indexOf("## Status")).split(/\n{2,}/).slice(2).map((r) => r.trim()).filter((t) => t && !/^#{1,3} /.test(t) && !/^\*\*Vṛtti\*\*$/.test(t)).map((t) => flat(t.replace(/^(?:>|-)\s+/, "").replace(/^\*Note:\s*/, "")));
    const got = allText(parsed).map(flat);
    expect([...got].sort()).toEqual([...expected, ...statusBody].sort());
  });
  it("checks every Devanāgarī block against its IAST; only two spellings of the source differ", () => {
    // Sambandhasiddhi §7 and §9: the IAST writes the sandhi (pramātur asya, gaur iti), the Devanāgarī keeps the visarga
    expect(parsed.report.devanagariMismatch).toEqual(["sambandhasiddhi §7", "sambandhasiddhi §9"]);
    expect(parsed.report.verseLineMismatch).toEqual([]);
  });
});
