import { describe, expect, it } from "vitest";
import { validPlace } from "./progress";

describe("a saved place", () => {
  it("accepts a live text and a page it has", () => {
    expect(validPlace("pratyabhijnahrdaya", "5")).toBe(true);
    expect(validPlace("spandanirnaya", "2.3")).toBe(true);
    expect(validPlace("pratyabhijnahrdaya", "front/opening")).toBe(true);
  });
  it("refuses anything else", () => {
    expect(validPlace("pratyabhijnahrdaya", "21")).toBe(false);
    expect(validPlace("tarkasamgraha", "1")).toBe(false);
    expect(validPlace(undefined, "1")).toBe(false);
    expect(validPlace("pratyabhijnahrdaya", 5)).toBe(false);
  });
});
