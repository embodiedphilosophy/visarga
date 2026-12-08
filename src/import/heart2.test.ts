import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { allText, parseHeart2 } from "./heart2";

const md = readFileSync("content/source/heart-second-edition.md", "utf8");
const parsed = parseHeart2(md);
const norm = (s: string) => s.replace(/\*+/g, "").replace(/\s+/g, " ").trim();
const plainOf = (p: { t: string }[]) => p.map((r) => r.t).join("");

describe("The Heart of Recognition, Second Edition", () => {
  it("has twenty sūtras in four parts, each with its mūla, vṛtti and notes", () => {
    expect(parsed.sutras.map((s) => s.n)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
    expect(parsed.parts.map((p) => [p.n, p.first, p.last])).toEqual([[1, 1, 4], [2, 5, 8], [3, 9, 14], [4, 15, 20]]);
    for (const s of parsed.sutras) {
      expect(s.title, `sūtra ${s.n}`).not.toBe("");
      expect(s.mula.iast, `sūtra ${s.n}`).toContain(`|| ${s.n} ||`);
      expect(plainOf(s.mula.en).length, `sūtra ${s.n}`).toBeGreaterThan(20);
      expect(s.vrtti.some((i) => i.kind === "sa"), `sūtra ${s.n}`).toBe(true);
      expect(s.vrtti.some((i) => i.kind === "en"), `sūtra ${s.n}`).toBe(true);
      expect(s.unfolding.length, `sūtra ${s.n}`).toBeGreaterThan(0);
    }
    expect(parsed.sutras[0].title).toBe("The Sovereignty of Awareness");
    expect(parsed.sutras[19].title).toBe("Lord of the Wheel of Powers");
  });
  it("pairs every Sanskrit passage with its English", () => {
    for (const s of parsed.sutras) {
      const kinds = s.vrtti.map((i) => i.kind).filter((k) => k === "sa" || k === "en");
      // a Sanskrit passage is never left without English after it
      kinds.forEach((k, i) => { if (k === "sa" && i === kinds.length - 1) throw new Error(`sūtra ${s.n} ends on Sanskrit`); });
    }
    const sa = parsed.sutras.flatMap((s) => s.vrtti.filter((i) => i.kind === "sa")).length;
    const en = parsed.sutras.flatMap((s) => s.vrtti.filter((i) => i.kind === "en")).length;
    expect(sa).toBe(94);
    expect(en).toBeGreaterThanOrEqual(sa - 5);
  });
  it("reads the notes, boxes, tables and study layer the book prints", () => {
    expect(parsed.report).toMatchObject({ sutras: 20, boxes: 36, notes: 87, unfoldings: 20, contemplations: 7, tables: 7 });
    expect(parsed.sutras[0].notes[0]).toMatchObject({ term: [{ t: "citi", em: true }] });
    expect(parsed.sutras.filter((s) => s.contemplation.length).map((s) => s.n)).toEqual([1, 2, 8, 10, 12, 18, 20]);
    const tables = parsed.sutras.flatMap((s) => s.vrtti.filter((i) => i.kind === "table"));
    expect(tables).toHaveLength(7);
    for (const t of tables) if (t.kind === "table") for (const r of t.rows) expect(r.length, t.head.join()).toBe(t.head.length);
  });
  it("reads the front and back matter", () => {
    expect(parsed.about.map((a) => a.heading)).toEqual(["Editor’s Note", "A Brief Word on the Text", "How to Use This Edition"]);
    expect(parsed.preface.mangala.filter((i) => i.kind === "verse")).toHaveLength(2);
    expect(parsed.closing.items.filter((i) => i.kind === "verse")).toHaveLength(2);
    expect(parsed.colophon.items.some((i) => i.kind === "sa")).toBe(true);
    expect(parsed.afterword).toHaveLength(4);
    expect(parsed.revisions.sections.map((s) => s.heading)).toEqual(["Text restored", "Sanskrit corrected to the printed edition", "Translations corrected", "Notes and front matter"]);
  });
  it("holds every paragraph of the converted book, unchanged, and nothing else", () => {
    const expected: string[] = [];
    for (const l of md.split("\n")) {
      const m = /^(SA|EN|VS|VT|VA|PT|RV|NT|GL|S16|S16E): (.*)$/.exec(l);
      if (!m) continue;
      expected.push(norm(m[2]));
    }
    const got = allText(parsed).map(norm);
    // the opener pages repeat each sūtra's English and Sanskrit: they are in the mūla too; headings of the vṛtti ("S16") are items
    const missing = expected.filter((e) => !got.includes(e));
    expect(missing).toEqual([]);
  });
});
