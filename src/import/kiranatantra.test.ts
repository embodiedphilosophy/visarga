import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { ktAllText, parseKiranatantra } from "./kiranatantra";
import { plain } from "./manuscript";

const p = parseKiranatantra(readFileSync("content/source/kiranatantra-visarga-edition.md", "utf8"));
const unit = (k: string) => p.units.find((u) => u.key === k)!;

describe("Kiraṇatantra importer", () => {
  it("reads 135 units in six chapters, in the document’s order", () => {
    expect(p.units).toHaveLength(135);
    expect(p.chapters.map((c) => c.keys.length)).toEqual([16, 28, 24, 25, 25, 17]);
    expect(p.units.slice(0, 2).map((u) => u.key)).toEqual(["1.0a", "1.0b"]);
    expect(new Set(p.units.map((u) => u.key)).size).toBe(135);
    expect(p.units.filter((u) => u.kind === "intro").map((u) => u.key)).toEqual(["3.0", "4.0", "5.0", "6.0"]);
  });
  it("reads 462 passages, and tells verses, Vṛtti and lead-ins apart", () => {
    expect(p.report.passages).toBe(462);
    expect(p.report.roles).toEqual({ root: 170, vrtti: 257, lead: 35 });
    expect(p.report.versesWithoutRoot).toEqual([]);
  });
  it("keeps the variants, the notes and the chapter blurbs", () => {
    expect(p.report.variants).toBe(42);
    expect(p.report.variantsUnparsed).toHaveLength(5);
    expect(p.report.notes).toBe(70);
    expect(p.chapters.map((c) => c.blurb.length)).toEqual([1, 1, 0, 0, 0, 0]);
  });
  it("keeps each verse’s translation as the document numbers it", () => {
    expect(unit("1.2").passages.find((x) => x.role === "root")!.english).toHaveLength(8);
  });
  it("pins the Devanāgarī that does not match its IAST", () => {
    expect(p.report.devanagariMismatch).toEqual(["1.11.7", "1.16.5", "5.6cd.2", "5.8cd.2", "5.9.4", "5.12cd.4"]);
  });
  it("never rewords the English", () => {
    expect(ktAllText(p)).toContain("Now comes the removal of the doubt");
    expect(plain(unit("1.0a").passages[0].english[0])).toMatch(/^Having bowed to that Stainless One/);
  });
});
