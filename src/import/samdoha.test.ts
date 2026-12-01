import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { allText, devanagariMatches, parseSamdoha } from "./samdoha";

const md = readFileSync("content/source/spandasamdoha-visarga-edition.md", "utf8");
const parsed = parseSamdoha(md);
const norm = (s: string) => s.replace(/\*+/g, "").replace(/\s+/g, " ").trim();

describe("Spandasaṃdoha, Visarga Edition", () => {
  it("has the editor's structure", () => {
    expect(parsed.sections.map((s) => s.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    const units = parsed.sections.flatMap((s) => s.units);
    expect(units.filter((u) => u.kind === "para").map((u) => u.n)).toEqual(Array.from({ length: 42 }, (_, i) => i + 1));
    expect(units.filter((u) => u.kind === "verse").map((u) => u.n)).toEqual([1, 2, 3]);
    expect(units.filter((u) => u.kind === "invocation")).toHaveLength(1);
    expect(parsed.closing.units.map((u) => u.key)).toEqual(["closing-1", "closing-2", "closing-3", "colophon"]);
    expect(new Set([...units, ...parsed.closing.units].map((u) => u.key)).size).toBe(50);
  });
  it("reads the root verse and the first section as written", () => {
    expect(parsed.root.iast).toBe("yasyonmeṣanimeṣābhyāṃ jagataḥ pralayodayau | taṃ śakticakravibhavaprabhavaṃ śaṃkaraṃ stumaḥ || 1 ||");
    expect(parsed.sections[0].title).toBe("Kṣemarāja's opening verses");
    expect(parsed.sections[0].pages).toBe("KSTS pp. 1–3");
    const p = parsed.sections[2].units[0];
    expect(p.label).toBe("¶3");
    expect(p.title).toBe("The first view");
    expect(p.pages).toBe("p. 4");
  });
  it("holds every paragraph of the document, unchanged, and nothing else", () => {
    const expected: string[] = [];
    for (const raw of md.split(/\n{2,}/)) {
      const t = raw.trim();
      if (!t || /^#{1,3} /.test(t)) continue;
      expected.push(norm(t.replace(/^(?:>|-)\s+/, "").replace(/^\*\*Note\.\*\*\s*/, "")));
    }
    const got = allText(parsed).map(norm);
    // a note's first paragraph loses its "Note." label; compare as multisets
    expect([...got].sort()).toEqual([...expected].sort());
  });
  it("keeps every note", () => {
    const labelled = (md.match(/^\*\*Note\.\*\*/gm) ?? []).length;
    const held = [...parsed.root.notes, ...parsed.sections.flatMap((s) => s.units.flatMap((u) => u.notes)), ...parsed.closing.units.flatMap((u) => u.notes)].length;
    expect(held).toBe(labelled);
  });
  it("checks every Devanāgarī block against its IAST, letter for letter", () => {
    expect(parsed.report.devanagariMismatch).toEqual([]);
    expect(devanagariMatches("राम", "rāmo")).toBe(false);
    expect(devanagariMatches("ओं नमः", "oṃ namaḥ")).toBe(true);
  });
});
