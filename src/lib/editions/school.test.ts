import { describe, expect, it } from "vitest";
import { canOpen, lessonText, moduleByNumber, modules } from "./school";

describe("School of Editing", () => {
  it("has ten modules and only the first is free", () => {
    const m = modules();
    expect(m.map((x) => x.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(m.filter((x) => x.free).map((x) => x.n)).toEqual([1]);
    expect(canOpen(m[0], false)).toBe(true);
    expect(canOpen(m[3], false)).toBe(false);
    expect(canOpen(m[3], true)).toBe(true);
  });
  it("says nothing for a lesson the editors have not written", () => {
    expect(lessonText(4)).toBeNull();
    expect(moduleByNumber(11)).toBeNull();
  });
});
