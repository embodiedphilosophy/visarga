import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseMahartha } from "./mahartha";

const source = readFileSync("content/source/M00035-etext.txt", "utf8");
const parsed = parseMahartha(source);
const seg = (key: string) => parsed.segments.find((s) => s.key === key)!;
const roots = parsed.segments.filter((s) => s.kind === "root");

describe("structure", () => {
  it("has the title, 13 opening verses, the overview, 71 gāthās and the closing parts", () => {
    expect(parsed.segments.map((s) => s.key)).toEqual([
      "mm.title",
      ...Array.from({ length: 13 }, (_, i) => `mm.opening.${i + 1}`),
      "mm.overview",
      ...Array.from({ length: 71 }, (_, i) => `mm.${i + 1}`),
      "mm.closing", "mm.colophon", "mm.appended",
    ]);
  });
  it("keeps the Muktabodha header on the record", () => {
    expect(parsed.header).toMatch(/Catalog number : M00035/);
    expect(parsed.header).toMatch(/Trivandrum Sanskrit Series No. 66/);
    expect(parsed.header).toMatch(/Revision 0: 02\/08\/2006/);
  });
});

describe("gāthās", () => {
  it("gives every gāthā an introduction, a verse and a commentary", () => {
    for (const s of roots) {
      expect(s.introduction!.text.length, `mm.${s.n} introduction`).toBeGreaterThan(20);
      expect(s.verse!.text.length, `mm.${s.n} verse`).toBeGreaterThan(20);
      expect(s.verse!.text.length, `mm.${s.n} verse`).toBeLessThan(400);
      expect(s.commentary!.text.length, `mm.${s.n} commentary`).toBeGreaterThan(300);
    }
  });
  it("ends every introduction with a dash, as the e-text does", () => {
    for (const s of roots) expect(s.introduction!.text, `mm.${s.n}`).toMatch(/-$/);
  });
  it("starts the famous ones in the right place", () => {
    expect(seg("mm.1").verse!.text).toMatch(/^natvā nityaśuddhau guroścaraṇau mahāprakāśasya/);
    expect(seg("mm.2").verse!.text).toMatch(/^vardhatāṃ mahāprakāśo/);
    expect(seg("mm.19").verse!.text).toMatch(/^ya eṣa viśvanāṭakaśailūṣaḥ/);
    expect(seg("mm.31").verse!.text).toMatch(/^tripuṭīmayaṃ khalu samastaṃ.*trailokyamekalam$/);
    expect(seg("mm.71").verse!.text.length).toBeGreaterThan(20);
  });
  it("finds the verses that carry no number of their own", () => {
    expect(parsed.report.verseUnnumbered).toEqual([10, 12, 38, 64]);
    expect(seg("mm.38").verse!.text).toBe("prakaṭitapañcaskandhe catuṣṣaṣṭirbhavanti vṛndacakre |");
    expect(seg("mm.12").verse!.text).toMatch(/^pṛthvīparamaśivayoḥ pratyāhāre/);
    expect(seg("mm.64").verse!.text).toMatch(/^yathā tava sthitistathāssva niścinta/);
    expect(seg("mm.10").verse!.text).toMatch(/^ūrdhvo jvalati prakāśo/);
  });
  it("reads the single-bar number printed after gāthā 32", () => {
    expect(seg("mm.32").commentary!.text).toMatch(/pāṇḍityapradarśanena$/);
    expect(seg("mm.33").introduction!.text).toMatch(/^nanvāsatāmete vigītā/);
  });
  it("reports the one end of a commentary it had to infer", () => {
    expect(parsed.report.commentaryEndInferred).toEqual([2]);
    expect(seg("mm.3").introduction!.text).toMatch(/^nanūktayuktyā vimraṣṭavyaḥ/);
  });
});

describe("text hygiene", () => {
  const all = parsed.segments.flatMap((s) => [s.introduction, s.verse, s.commentary].filter(Boolean));
  it("leaves no verse numbers, rules or wrap artifacts in the text", () => {
    for (const b of all) {
      expect(b!.text).not.toMatch(/\|\|\s*\d+\s*\|\||#{5}|⟪|⟫/);
    }
  });
  it("is NFC and has no doubled spaces", () => {
    for (const b of all) {
      expect(b!.text.normalize("NFC")).toBe(b!.text);
      expect(b!.text).not.toMatch(/ {2,}/);
    }
  });
  it("joins line-break hyphens", () => {
    expect(seg("mm.overview").verse!.text).toContain("pratipādanapravṛttam");
    expect(seg("mm.overview").verse!.text).not.toContain("prati-");
  });
  it("has no apparatus or gaps: this e-text has none", () => {
    for (const b of all) {
      expect(b!.notes).toEqual([]);
      expect(b!.gaps).toEqual([]);
    }
  });
});
