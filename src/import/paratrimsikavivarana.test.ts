import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { parsePt, ptAllText } from "./paratrimsikavivarana";
import { plain } from "./manuscript";

const p = parsePt(readFileSync("content/source/paratrimsikavivarana-visarga-edition.md", "utf8"));

describe("Parātriṃśikāvivaraṇa importer", () => {
  it("reads 99 units in 13 instalment sections, in the document’s order", () => {
    expect(p.units).toHaveLength(99);
    expect(p.instalments.map((x) => `${x.id}:${x.keys.length}`).join(" ")).toBe("1a:5 1b:9 2:8 3:11 4:8 5:9 6:7 7:9 8:9 9:6 10:8 11:6 12:4");
    expect(p.units.slice(0, 7).map((u) => u.key)).toEqual(["m.1", "m.2", "m.3", "m.4", "m.5", "pt.1", "s.1"]);
    expect(p.units.filter((u) => u.kind === "pt").map((u) => u.key)).toEqual(["pt.1", "pt.1b", "pt.3", "pt.5"]);
    expect(p.units.filter((u) => u.kind === "section")).toHaveLength(86 + 4);
    expect(new Set(p.units.map((u) => u.key)).size).toBe(99);
  });
  it("keeps the ṭippaṇī and the notes apart from the translation", () => {
    expect(p.units.filter((u) => u.tippani.length)).toHaveLength(71);
    expect(p.units.filter((u) => u.notes.length)).toHaveLength(98);
  });
  it("reads 203 apparatus entries and attaches most of them to the unit that holds the lemma", () => {
    expect(p.entries).toHaveLength(203);
    expect(p.report.entriesUnattached).toHaveLength(53);
    expect(p.report.instalmentsWithoutApparatus).toEqual(["12"]);
    expect(p.units.reduce((a, u) => a + u.apparatus.length, 0)).toBe(150);
    expect(p.entries.find((e) => e.entry.id === "ptv-1-03")!.entry.options).toEqual(["gen. pl. with pratibhācamatkṛtim (gloss: svīyaśaktīnām) — adopted", "acc. sg. fem., in apposition to parām anuttarām"]);
  });
  it("pins the Devanāgarī that does not match its IAST", () => {
    expect(p.report.devanagariMismatch).toEqual(["s.37"]);
  });
  it("never rewords the English", () => {
    expect(plain(p.units[5].english[0].runs)).toBe("The Goddess said:");
    expect(ptAllText(p)).toContain("The Mother, whose great radiance in the fresh emanation rests on the stainless digit");
  });
});
