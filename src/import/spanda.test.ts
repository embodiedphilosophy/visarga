import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseSpanda } from "./spanda";

const source = readFileSync("content/source/M00163-etext.txt", "utf8");
const parsed = parseSpanda(source);
const by = Object.fromEntries(parsed.segments.map((s) => [s.key, s]));
const blocks = parsed.segments.flatMap((s) => [s.verse, s.commentary, s.introduction]).filter(Boolean);

describe("Spandakārikā with the Nirṇaya (M00163)", () => {
  it("finds 51 kārikās in sections of 25, 7 and 19", () => {
    const roots = parsed.segments.filter((s) => s.kind === "root");
    expect(roots).toHaveLength(51);
    for (const [sec, count] of [[1, 25], [2, 7], [3, 19]] as const) {
      expect(roots.filter((s) => s.section === sec).map((s) => s.n)).toEqual(Array.from({ length: count }, (_, i) => i + 1));
    }
  });
  it("opens with the first kārikā and a section introduction", () => {
    expect(by["sp.1.1"].verse!.text).toMatch(/^yasyonmeṣanimeṣābhyāṃ jagataḥ pralayodayau \| taṃ śakticakravibhavaprabhavaṃ śaṃkaraṃ stumaḥ/);
    expect(by["sp.1.intro"].verse!.text.endsWith("atha granthārtho vyākhyāyate")).toBe(true);
    expect(by["sp.1.1"].commentary!.text.startsWith("śam upaśāntā")).toBe(true);
  });
  it("keeps every apparatus note and every gap of the e-text", () => {
    expect(blocks.reduce((n, b) => n + b!.notes.length, 0)).toBe((source.match(/\[/g) ?? []).length);
    expect(parsed.report.gapCount).toBe((source.match(/##-/g) ?? []).length);
  });
  it("strips printed verse numbers from the text", () => {
    for (const s of parsed.segments.filter((x) => x.kind === "root")) {
      expect(s.verse!.text, s.key).not.toMatch(/\|\|\s*\d+\s*\|\|\s*$/);
    }
  });
  it("handles the irregular places in the source", () => {
    // Verses printed together share one commentary, which follows the last of them.
    expect(parsed.report.groupedVerses).toContain("sp.1.6");
    expect(by["sp.1.7"].commentary!.text.startsWith("tannirṇītaṃ")).toBe(true);
    // Commentary on 3.16 closes with a misprinted "|| 17 ||"; the real 3.17 has no commentary.
    expect(by["sp.3.16"].commentary!.text.length).toBeGreaterThan(300);
    expect(by["sp.3.17"].verse!.text).toMatch(/^tanmātrodayarūpeṇa .* puryaṣṭakena saṃruddhastadutthaṃ pratyayodbhavam$/);
    expect(by["sp.3.17"].introduction!.text).toMatch(/^itthaṃkāraṃ/);
    // A run-in sentence sits before verse 3.4.
    expect(by["sp.3.4"].introduction!.text).toMatch(/^evaṃ svapnasauṣuptanirdalanopāyaṃ/);
    expect(by["sp.3.4"].verse!.text.startsWith("yathā hyartho'sphuṭo")).toBe(true);
  });
  it("keeps the closing niḥṣyanda and the colophon", () => {
    expect(by["sp.4"].verse!.text.startsWith("atha caturtho")).toBe(true);
    expect(by["sp.colophon"].verse!.text).toMatch(/^samāpto'yaṃ śrīspandanirṇayaḥ/);
    expect(by["sp.1.end"].verse!.text).toMatch(/prathamo niḥṣyandaḥ/);
  });
  it("records 1925 page anchors", () => {
    const pages = blocks.flatMap((b) => b!.pages.map((p) => p.n));
    expect(Math.min(...pages)).toBeGreaterThanOrEqual(1);
    expect(Math.max(...pages)).toBe(78);
  });
});
