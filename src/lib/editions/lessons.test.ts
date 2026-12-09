import { describe, expect, it } from "vitest";
import { figures, lesson } from "./school";

describe("the editing course text", () => {
  it("has all ten lessons with every part", () => {
    for (let n = 1; n <= 10; n++) {
      const l = lesson(n);
      expect(l, `module ${n}`).not.toBeNull();
      expect(l!.standfirst.length).toBeGreaterThan(20);
      expect(l!.lesson.length).toBeGreaterThan(1500);
      expect(l!.keyTerms.length).toBeGreaterThan(20);
      expect(l!.exercise.length).toBeGreaterThan(20);
    }
  });
  it("every figure cited in a lesson is in the figure list, and the other way round", () => {
    const listed = new Set(figures().map((f) => f.id));
    const cited = new Set<string>();
    for (let n = 1; n <= 10; n++) for (const m of lesson(n)!.lesson.matchAll(/\[Fig\. (\d+\.\d+)\]/g)) cited.add(m[1]);
    expect([...cited].filter((id) => !listed.has(id))).toEqual([]);
    expect([...listed].filter((id) => !cited.has(id))).toEqual([]);
  });
});
