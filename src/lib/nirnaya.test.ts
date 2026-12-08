import { describe, expect, it } from "vitest";
import { nnVerses } from "./nirnaya";

describe("the Nirṇaya translation joined to the verses", () => {
  const v = nnVerses();
  it("covers all 51 verses, numbered by niḥṣyanda", () => {
    expect([...v.keys()]).toHaveLength(51);
    expect(v.has("1.1") && v.has("1.25") && v.has("2.7") && v.has("3.19")).toBe(true);
  });
  it("puts the commentary and a shared translation on the last verse of a group", () => {
    expect(v.get("1.6")!.translatedWithNext).toBe(true);
    expect(v.get("1.6")!.commentary).toBeNull();
    expect(v.get("1.7")!.commentary?.units.length).toBeGreaterThan(0);
    expect(v.get("1.7")!.translation.length).toBe(1);
    expect(v.get("1.8")!.commentary?.units.length).toBeGreaterThan(0);
  });
  it("gives every verse a translation, itself or its group's", () => {
    for (const [ref, x] of v) expect(x.translation.length > 0 || x.translatedWithNext, ref).toBe(true);
  });
  it("opens each instalment on its first verse", () => {
    expect([...v.values()].filter((x) => x.firstOfInstalment)).toHaveLength(11);
    expect(v.get("1.2")!.lead?.units.map((u) => u.label)).toEqual(["§20"]);
  });
});
