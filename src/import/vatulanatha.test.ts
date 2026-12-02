import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { allText, devanagariMatches, parseVatulanatha } from "./vatulanatha";

const md = readFileSync("content/source/vatulanatha-visarga-edition.md", "utf8");
const parsed = parseVatulanatha(md);
const norm = (s: string) => s.replace(/\*+/g, "").replace(/\s+/g, " ").trim();

describe("Vātūlanātha-sūtras, Visarga Edition", () => {
  it("has the editor's structure: 13 sūtras, 6 maṅgala verses, 8 apparatus entries, 16 corrections", () => {
    expect(parsed.sutras.map((s) => s.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]);
    expect(parsed.opening.units).toHaveLength(8); // invocation, title line, six verses
    expect(parsed.opening.units.slice(2).every((u) => /\|\| \d \|\|/.test(u.iast))).toBe(true);
    const apps = [...parsed.opening.apparatus, ...parsed.sutras.flatMap((s) => s.apparatus)];
    expect(apps.map((a) => a.id)).toEqual(["vns.intro-a1", "vns.2-a1", "vns.3-a1", "vns.4-a1", "vns.11-a1", "vns.13-a1", "vns.13-a2", "vns.13-a3"]);
    expect(parsed.corrections.items).toHaveLength(16);
    expect(parsed.groups.map((g) => [g.first, g.last])).toEqual([[1, 4], [5, 8], [9, 13]]);
    expect(parsed.sutras[0].lead).toBeNull();
    expect(parsed.sutras[1].lead).not.toBeNull();
  });
  it("finds every apparatus lemma and every correction in its own segment", () => {
    expect(parsed.report.lemmasNotFound).toEqual([]);
    expect(parsed.report.correctionsNotFound).toEqual([]);
  });
  it("records each apparatus entry with its readings, sigla and renderings", () => {
    const a = parsed.sutras[2].apparatus[0];
    expect(a.kind).toBe("division");
    expect(a.status).toBe("open");
    expect(a.readings.find((r) => r.adopted)?.text).toBe("pañcaphaṇadharmā nibandhakaḥ");
    expect(a.readings.find((r) => r.sigla.includes("K"))?.text).toBe("pañcaphaṇadharmānibandhakaḥ");
    expect(a.renderings.map((r) => r.status)).toEqual(["in_text", "on_record", "on_record", "declined"]);
    expect(parsed.sigla.map((s) => s[0])).toEqual(["K", "K[ ]", "Kt", "M", "em.", "conj.", "A, B, C"]);
  });
  it("holds every paragraph of the edition, unchanged, and nothing else", () => {
    const expected: string[] = [];
    const body = md.slice(md.indexOf("## Editorial note"), md.indexOf("## Glossary and textual notes"));
    const labels = /^(\*\*(Notes|Vṛtti|Lead-in|Sūtra \d+|Introduction to the sūtras)\*\*|\*\*Apparatus\*\* ·)/;
    for (const raw of body.replace(/```yaml[\s\S]*?```/g, "").split(/\n{2,}/)) {
      const t = raw.trim();
      if (!t || /^#{1,3} /.test(t) || labels.test(t) || t.startsWith("|")) continue;
      expected.push(norm(t.replace(/^-\s+/, "")));
    }
    expect([...allText(parsed).map(norm)].sort()).toEqual([...expected].sort());
  });
  it("checks every Devanāgarī block against its IAST, letter for letter", () => {
    expect(parsed.report.devanagariMismatch).toEqual([]);
    expect(devanagariMatches("राम", "rāmo")).toBe(false);
    expect(devanagariMatches("स्थितिप्ररोहमवलम्बयति", "sthitiprarohaṃ avalambayati")).toBe(true);
  });
});
