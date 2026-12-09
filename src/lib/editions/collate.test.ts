import { describe, expect, it } from "vitest";
import { align, collate, orthKey, readingsAt, tokenize } from "./collate";

const A = "yasyonmeṣanimeṣābhyāṃ jagataḥ pralayodayau ॥ 1 ॥";
describe("collation", () => {
  it("splits words and drops verse numbers", () => {
    expect(tokenize(A)).toEqual(["yasyonmeṣanimeṣābhyāṃ", "jagataḥ", "pralayodayau"]);
  });
  it("treats nasal, b/v and doubling after r as orthographic", () => {
    expect(orthKey("saṃbandha")).toBe(orthKey("saṅvandha"));
    expect(orthKey("dharmma")).toBe(orthKey("dharma"));
    expect(orthKey("jagataḥ")).not.toBe(orthKey("jagatāḥ"));
  });
  it("aligns an omission and an addition", () => {
    const r = align(["a", "b", "c", "d"], ["a", "c", "d", "e"]);
    expect(r.at).toEqual(["a", null, "c", "d"]);
    expect(r.add[4]).toEqual(["e"]);
  });
  it("builds a grid with the three kinds of difference", () => {
    const c = collate([
      { siglum: "A", text: "yasyonmeṣanimeṣābhyāṃ jagataḥ pralayodayau" },
      { siglum: "B", text: "yasyonmeṣanimeṣābhyāṅ jagataḥ pralayodayau" },
      { siglum: "C", text: "yasyonmeṣanimeṣābhyāṃ jagatām pralayodayau tam" },
      { siglum: "D", text: "" },
    ])!;
    expect(c.sigla).toEqual(["A", "B", "C"]);
    expect(c.columns[0].cells.B.kind).toBe("orth");
    expect(c.columns[1].cells.C).toEqual({ text: "jagatām", kind: "subst" });
    expect(c.columns[c.columns.length - 1]).toMatchObject({ label: "+", cells: { C: { text: "tam", kind: "add" } } });
    expect(c.stats).toMatchObject({ words: 3, substantive: 2, orthographic: 1 });
    expect(readingsAt(c.columns[0], true)).toHaveLength(1);
    expect(readingsAt(c.columns[0], false)).toHaveLength(2);
  });
  it("needs two witnesses with text, and can take another base", () => {
    expect(collate([{ siglum: "A", text: "x y" }, { siglum: "B", text: " " }])).toBeNull();
    expect(collate([{ siglum: "A", text: "x yy" }, { siglum: "B", text: "x yy" }], "B")!.base).toBe("B");
  });
});
