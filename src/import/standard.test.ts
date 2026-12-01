import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { describeParse, parseStandard } from "./standard";
import { parseManuscript, plain } from "./manuscript";

describe("the standard-layout importer", () => {
  const md = readFileSync("content/source/manuscript.md", "utf8");
  const t = parseStandard(md);
  const h = parseManuscript(md);

  it("finds the Heart's divisions and sūtras the same way the Heart importer does", () => {
    expect(t.units.map((u) => u.n)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
    expect(t.divisions).toHaveLength(5);
    expect(t.divisions.map((d) => [d.from, d.to])).toEqual(h.movements.map((m) => m.sutras));
    expect(t.divisions[0].description.length).toBeGreaterThan(0);
  });
  it("keeps every field of every sūtra unchanged", () => {
    for (const s of h.sutras) {
      const u = t.units.find((x) => x.n === s.n)!;
      expect(u.transliteration, `${s.n}`).toBe(s.transliteration);
      expect(plain(u.rendering), `${s.n}`).toBe(plain(s.rendering));
      expect(u.reading.map(plain), `${s.n}`).toEqual(s.reading.map(plain));
      expect(plain(u.loci ?? []), `${s.n}`).toBe(plain(s.loci));
      expect(u.commentary.length, `${s.n}`).toBe(s.commentary.length);
      expect(u.division, `${s.n}`).toBe(s.movement);
    }
  });
  it("reads the template", () => {
    const tpl = parseStandard(readFileSync("public/templates/visarga-translation-template.md", "utf8"));
    expect(tpl.units.length).toBe(2);
    expect(tpl.divisions).toHaveLength(1);
    expect(tpl.front.map((s) => s.heading)).toContain("Preface");
    expect(tpl.back.map((s) => s.heading)).toContain("Glossary");
    expect(describeParse(tpl)).toMatch(/2 sūtras in 1 division/);
  });
  it("refuses a manuscript with no title", () => {
    expect(() => parseStandard("no title here")).toThrow(/title/);
  });
});
