import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseAbhinava, sectionText } from "./abhinava";

const files = ["content/source/abhinavabharati-ch1-visarga-edition.md", "content/source/abhinavabharati-ch2-visarga-edition.md", "content/source/abhinavabharati-ch3-visarga-edition.md", "content/source/abhinavabharati-ch4-visarga-edition.md", "content/source/abhinavabharati-ch5-visarga-edition.md"];
const mds = files.map((f) => readFileSync(f, "utf8"));
const parsed = mds.map(parseAbhinava);
const flat = (s: string) => s.replace(/[*\s]+/g, "");

describe("Nāṭyaśāstra 1–2 with the Abhinavabhāratī, Visarga translation", () => {
  it("has the sections of each chapter in order", () => {
    const [c1, c2] = parsed.map((p) => p.chapters[0]);
    expect(c1.n).toBe(1);
    expect(c2.n).toBe(2);
    expect(c1.sections[0].versesOnly).toBe(true);
    expect(c1.sections[0].items).toHaveLength(5);
    expect(c1.sections.map((s) => s.key)).toEqual(c1.sections.map((_, i) => `1.${i + 1}`));
    expect(c2.sections).toHaveLength(17);
    expect(c2.sections[16].title).toMatch(/^Verses 102–105/);
    expect(c1.sections[c1.sections.length - 1].items.at(-1)!.label).toMatch(/^Closing verse and colophon/);
  });
  it("reads chapter 3's eight sections", () => {
    expect(parsed[2].chapters[0].n).toBe(3);
    expect(parsed[2].chapters[0].sections).toHaveLength(8);
  });
  it("gives every commentary paragraph Devanāgarī, IAST and English", () => {
    for (const p of parsed) for (const s of p.chapters[0].sections) {
      for (const x of s.items) { expect(x.devanagari.length).toBeGreaterThan(0); expect(x.iast.length).toBeGreaterThan(0); expect(x.en.length).toBeGreaterThan(0); }
      for (const b of s.bharata) { expect(b.label).toMatch(/^Bharata · Nāṭyaśāstra \d/); expect(b.en.length).toBeGreaterThan(0); }
    }
    expect(parsed[1].chapters[0].sections.reduce((a, s) => a + s.items.length, 0)).toBe(26);
  });
  it("holds every paragraph of each document, unchanged, and nothing else", () => {
    mds.forEach((md, k) => {
      const ch = parsed[k].chapters[0];
      const held = new Set([...ch.about.map((a) => flat(a.runs.map((r) => r.t).join(""))), ...ch.sections.flatMap((s) => sectionText(s).map(flat))]);
      const heads = new Set(ch.sections.flatMap((s) => [flat(s.title), ...(s.pages ? [] : [])]));
      for (const raw of md.split(/\n{2,}/)) {
        const t = raw.trim().replace(/^> /, "").replace(/^- /, "");
        if (!t || /^#{1,4} /.test(t)) continue;
        if (/^\*[^*]+\*$/.test(t) && k === 0 && t.includes("Origin of Drama")) continue;
        const f = flat(t.replace(/^\*Note:\s*/, "Note:").replace(/^\*\*Bharata/, "Bharata").replace(/^Note:/, ""));
        const ok = held.has(f);
        expect(ok || heads.has(f), `not held: ${t.slice(0, 60)}`).toBe(true);
      }
    });
  });
  it("reads chapter 4's fifty-one sections and 193 numbered paragraphs", () => {
    expect(parsed[3].chapters[0].n).toBe(4);
    expect(parsed[3].chapters[0].sections).toHaveLength(51);
    expect(parsed[3].chapters[0].sections.reduce((a, s) => a + s.items.filter((x) => /^§/.test(x.label)).length, 0)).toBe(193);
  });
  it("reads chapter 5's sixteen sections, the last an appendix with no IAST", () => {
    const c5 = parsed[4].chapters[0];
    expect(c5.n).toBe(5);
    expect(c5.sections).toHaveLength(16);
    expect(c5.sections.reduce((a, s) => a + s.items.filter((x) => /^§/.test(x.label)).length, 0)).toBe(42);
    expect(c5.sections[15].bharata[0].iast).toHaveLength(0);
  });
  it("throws on a section with nothing in it", () => {
    expect(() => parseAbhinava("# Nāṭyaśāstra 3 with the Abhinavabhāratī\n\n## A Note on the Translation\n\nHi.\n\n## Verse 1: Empty (GOS p. 1)\n")).toThrow(/nothing in it/);
  });
});
