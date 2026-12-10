import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseAbhinava, sectionText } from "./abhinava";

const files = ["content/source/abhinavabharati-ch1-visarga-edition.md", "content/source/abhinavabharati-ch2-visarga-edition.md", "content/source/abhinavabharati-ch3-visarga-edition.md", "content/source/abhinavabharati-ch4-visarga-edition.md", "content/source/abhinavabharati-ch5-visarga-edition.md", "content/source/abhinavabharati-ch6-visarga-edition.md", "content/source/abhinavabharati-ch7-visarga-edition.md", "content/source/abhinavabharati-ch8-visarga-edition.md", "content/source/abhinavabharati-ch9-visarga-edition.md", "content/source/abhinavabharati-ch10-visarga-edition.md", "content/source/abhinavabharati-ch11-visarga-edition.md"];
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
      for (const x of s.items) {
        // a sub-heading in the commentary (chapter 6) is a lead-in with English only
        if (x.n === null && x.devanagari.length === 0) { expect(x.en.length).toBeGreaterThan(0); continue; }
        expect(x.devanagari.length).toBeGreaterThan(0); expect(x.iast.length).toBeGreaterThan(0); expect(x.en.length).toBeGreaterThan(0);
      }
      for (const b of s.bharata) { expect(b.label).toMatch(/^Bharata · Nāṭyaśāstra \d/); if (!(s.key === "6.30" || s.key === "6.34" || s.key === "8.3")) expect(b.en.length).toBeGreaterThan(0); }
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
        if (/^\*End of chapter \d+\.\*$/.test(t)) continue;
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
  it("reads chapter 6: the rasa-sūtra as seven parts, §1–§60 beside the chapter's own numbering", () => {
    const c6 = parsed[5].chapters[0];
    expect(c6.n).toBe(6);
    expect(c6.sections).toHaveLength(38);
    expect(c6.sections[8].title).toMatch(/^Rasa-sūtra, Part One/);
    const nums = (secs: typeof c6.sections) => secs.flatMap((s) => s.items.map((x) => x.n)).filter((n): n is number => n !== null);
    // the rasa-sūtra keeps its own §1–§60 (sections 6.9–6.15); the chapter's own numbering resumes at §16 after it
    expect(nums(c6.sections.slice(8, 15))).toEqual(Array.from({ length: 60 }, (_, i) => i + 1));
    expect(nums(c6.sections)).toHaveLength(164);
    // two Bharata passages arrive without an English translation in the manuscript
    expect(c6.sections.flatMap((s) => s.bharata).filter((b) => b.en.length === 0).map((b) => b.label)).toHaveLength(2);
  });
  it("reads chapter 7: eleven sections, thirty-seven paragraphs, most pages without a surviving commentary", () => {
    const c7 = parsed[6].chapters[0];
    expect(c7.n).toBe(7);
    expect(c7.sections).toHaveLength(11);
    expect(c7.sections.reduce((a, s) => a + s.items.filter((x) => /^§/.test(x.label)).length, 0)).toBe(37);
    // pages 342–350 and 375–378 have no commentary
    expect(c7.sections.filter((s) => s.items.length === 0).map((s) => s.key)).toEqual(["7.3", "7.4", "7.11"]);
    // the variants given as a list stay as separate notes
    expect(c7.sections[2].bharata[0].notes.length).toBeGreaterThan(3);
  });
  it("reads chapter 8: six sections of Bharata's verses, with no commentary (it has not survived)", () => {
    const c8 = parsed[7].chapters[0];
    expect(c8.n).toBe(8);
    expect(c8.sections).toHaveLength(6);
    expect(c8.sections.every((s) => s.items.length === 0 && s.bharata.length === 1)).toBe(true);
    expect(c8.sections[0].bharata[0].notes.length).toBeGreaterThan(1);
  });
  it("throws on a section with nothing in it", () => {
    expect(() => parseAbhinava("# Nāṭyaśāstra 3 with the Abhinavabhāratī\n\n## A Note on the Translation\n\nHi.\n\n## Verse 1: Empty (GOS p. 1)\n")).toThrow(/nothing in it/);
  });
  it("reads chapter 9: seventeen sections, each with Bharata's verses and Abhinava's commentary", () => {
    const c9 = parsed[8].chapters[0];
    expect(c9.n).toBe(9);
    expect(c9.sections).toHaveLength(17);
    expect(c9.sections.every((s) => s.bharata.length === 1)).toBe(true);
    // from §5 on the source gives the verses without the "Bharata ·" label line: it is made from the heading
    expect(c9.sections[4].bharata[0].label).toBe("Bharata · Nāṭyaśāstra 9.57–70 · pp. 40–43");
    expect(c9.sections.reduce((a, s) => a + s.items.length, 0)).toBeGreaterThan(80);
  });
  it("reads chapter 10: five sections of Bharata's verses (each with its English) and Abhinava's commentary", () => {
    const c10 = parsed[9].chapters[0];
    expect(c10.n).toBe(10);
    expect(c10.sections.map((s) => s.key)).toEqual(["10.1", "10.2", "10.3", "10.4", "10.5"]);
    expect(c10.sections.every((s) => s.bharata.length === 1 && s.bharata[0].en.length >= 13)).toBe(true);
    expect(c10.sections.reduce((a, s) => a + s.items.length, 0)).toBe(20);
  });
  it("reads chapter 11: two sections of Bharata's verses (each with its English) and Abhinava's four paragraphs", () => {
    const c11 = parsed[10].chapters[0];
    expect(c11.n).toBe(11);
    expect(c11.sections.map((s) => s.key)).toEqual(["11.1", "11.2"]);
    expect(c11.sections.map((s) => s.bharata[0].en.length)).toEqual([30, 41]);
    expect(c11.sections.reduce((a, s) => a + s.items.length, 0)).toBe(4);
  });
});
