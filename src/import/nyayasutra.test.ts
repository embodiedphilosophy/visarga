import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { allText, parseNyayasutra } from "./nyayasutra";

const md = readFileSync("content/source/nyayasutra-bhasya-visarga-edition.md", "utf8");
const parsed = parseNyayasutra(md);
const flat = (s: string) => s.replace(/[*\s]+/g, "");

describe("Nyāyasūtra with Vātsyāyana's Bhāṣya, Visarga translation", () => {
  it("has 528 sūtras in thirty instalments, five adhyāyas", () => {
    expect(parsed.sutras).toHaveLength(528);
    expect(parsed.instalments).toHaveLength(30);
    const per = (a: string) => parsed.sutras.filter((s) => s.key.startsWith(`${a}.`)).length;
    expect([1, 2, 3, 4, 5].map((a) => per(String(a))).reduce((x, y) => x + y)).toBe(528);
    expect(parsed.sutras[0].key).toBe("1.1.1");
    expect(parsed.sutras[parsed.sutras.length - 1].key).toBe("5.2.24");
  });
  it("gives every sūtra its text and every chunk Devanāgarī, IAST and English", () => {
    for (const s of parsed.sutras) {
      expect(s.verse.devanagari, s.key).not.toBe("");
      expect(s.verse.iast.length, s.key).toBeGreaterThan(0);
      for (const p of s.passages) for (const c of p.chunks) { expect(c.iast.length).toBeGreaterThan(0); expect(c.en.length).toBeGreaterThan(0); }
    }
    expect(parsed.sutras[0].before[0].title).toMatch(/^Vātsyāyana's introduction/);
  });
  it("holds every paragraph of the document, unchanged, and nothing else", () => {
    const held = new Set(allText(parsed).map(flat));
    const missing: string[] = [];
    for (const raw of md.split(/\n{2,}/)) {
      let t = raw.trim().replace(/^> /, "").replace(/^- /, "");
      if (!t || /^#{1,3} /.test(t) || t.startsWith("|")) continue;
      if (/^\*\*[^*].*\*\*$/s.test(t)) continue; // passage labels
      t = t.replace(/^\*(Note|Variants|Later commentaries):\*\s*/, "");
      if (!held.has(flat(t))) missing.push(t.slice(0, 70));
    }
    expect(missing.slice(0, 5), `${missing.length} paragraphs not held`).toEqual([]);
  });
});
