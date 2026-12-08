import { describe, expect, it } from "vitest";
import { markLemmas, resolveKey } from "./lemmas";

const e = (id: string, lemma: string) => ({ id, lemma, status: "open" });

describe("markLemmas", () => {
  it("marks a lemma and leaves every character of the line in place", () => {
    const line = "ekaṃ sat viprā bahudhā vadanti";
    const out = markLemmas(line, [e("a", "bahudhā")]);
    expect(out.map((p) => (typeof p === "string" ? p : p.text)).join("")).toBe(line);
    expect(out.some((p) => typeof p !== "string" && p.text === "bahudhā")).toBe(true);
  });
  it("finds a lemma across spaces and punctuation, and skips what is not there or overlaps", () => {
    const line = "tat-savitur vareṇyam";
    const out = markLemmas(line, [e("a", "savitur vareṇyam"), e("b", "vareṇyam"), e("c", "absent")]);
    expect(out.filter((p) => typeof p !== "string")).toHaveLength(1);
    expect(out.map((p) => (typeof p === "string" ? p : p.text)).join("")).toBe(line);
  });
});

describe("resolveKey", () => {
  const keys = ["1.1", "1.2", "2.1", "3.1.4"];
  it("takes exact keys, unique suffixes, and refuses a guess", () => {
    expect(resolveKey("2.1", keys)).toBe("2.1");
    expect(resolveKey("v. 2", keys)).toBe("1.2");
    expect(resolveKey("4", keys)).toBe("3.1.4");
    expect(resolveKey("1", keys)).toBeNull();
    expect(resolveKey("99", keys)).toBeNull();
  });
});
