import { describe, expect, it } from "vitest";
import { collate } from "./collate";
import { checks, entries, line, toTei } from "./apparatus";

const c = collate([
  { siglum: "A", text: "yasya jagataḥ pralayodayau tam" },
  { siglum: "B", text: "yasya jagatām pralayodayau" },
  { siglum: "C", text: "yasya jagataḥ pralayodayau tam" },
])!;
const pick = (position: number, baseWord: string, chosen: string, note = "") => ({ base: "A", position, baseWord, chosen, note });
const saved = [pick(1, "jagataḥ", "jagataḥ", "two witnesses"), pick(3, "tam", "tam")];

describe("apparatus", () => {
  it("builds entries from decided places only", () => {
    const e = entries(c, saved);
    expect(e.map((x) => [x.label, x.lemma, x.supporting, x.variants])).toEqual([
      ["2", "jagataḥ", ["A", "C"], [{ text: "jagatām", sigla: ["B"] }]],
      ["4", "tam", ["A", "C"], [{ text: "om.", sigla: ["B"] }]],
    ]);
    expect(entries(c, [])).toEqual([]);
  });
  it("prints the negative and the positive form", () => {
    const [e] = entries(c, saved);
    expect(line(e, "negative")).toBe("jagataḥ ] jagatām B");
    expect(line(e, "positive")).toBe("jagataḥ A C ] jagatām B");
  });
  it("checks: open places block export, missing notes only warn", () => {
    expect(checks(c, [saved[0]])).toMatchObject({ open: 1, ready: false });
    expect(checks(c, saved)).toEqual({ open: 0, stale: 0, noNote: 1, ready: true });
  });
  it("exports TEI with escaped text, the lemma and its variants", () => {
    const xml = toTei("A & B", c, saved, [{ siglum: "A", description: "Library <x>" }]);
    expect(xml).toContain("<title>A &amp; B</title>");
    expect(xml).toContain('<app><lem wit="#w-A #w-C">jagataḥ</lem><rdg wit="#w-B">jagatām</rdg><note>two witnesses</note></app>');
    expect(xml).toContain("Library &lt;x&gt;");
    expect(xml).toContain("<ab>yasya <app>");
  });
});
