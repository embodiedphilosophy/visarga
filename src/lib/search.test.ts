import { describe, expect, it } from "vitest";
import { allThemes, fold, parseQuery, search, searchIndex, themesFor, toIast } from "./search";

describe("folding Sanskrit for search", () => {
  it("ignores diacritics, hyphens, avagraha and word divisions", () => {
    expect(fold("śakti-cakra-vibhava")).toBe(fold("sakticakravibhava"));
    expect(fold("svātantryaśaktiḥ")).toBe("svatantryasaktih");
    expect(fold("'smi")).toBe("smi");
  });
  it("reads Devanāgarī queries as IAST", () => {
    expect(fold(toIast("स्पन्द"))).toBe("spanda");
  });
  it("reads phrases and themes", () => {
    expect(parseQuery('"wheel of powers" spanda').phrases).toEqual(["wheelofpowers"]);
    expect(parseQuery("theme:vibration").theme?.slug).toBe("vibration");
    expect(themesFor("Vimarśa").map((t) => t.slug)).toContain("reflective-awareness");
  });
});

describe("searching every text", () => {
  it("finds a Sanskrit term however it is spelled, across texts", () => {
    const a = search("svatantra", { includeMembers: false, limit: 500 });
    const b = search("svātantrya", { includeMembers: false, limit: 500 });
    expect(a.total).toBeGreaterThan(10);
    expect(new Set(a.results.map((r) => r.slug)).size).toBeGreaterThan(2);
    expect(b.total).toBeGreaterThan(5);
  });
  it("finds English too, and a quoted phrase", () => {
    expect(search("wheel of powers", { includeMembers: false }).total).toBeGreaterThan(0);
    expect(search('"wheel of powers"', { includeMembers: false }).results.length).toBeGreaterThan(0);
    expect(search("xqzvbk", { includeMembers: false }).total).toBe(0);
  });
  it("marks the match inside the original text, with its diacritics", () => {
    const r = search("sphuratta", { includeMembers: false, limit: 500 }).results;
    expect(r.some((x) => x.hits.some((h) => /sphurattā/i.test(h.hit.normalize("NFC"))))).toBe(true);
  });
  it("never returns the editorial reading to a reader who is not a member", () => {
    const open = search("load-bearing", { includeMembers: false, limit: 500 });
    expect(open.results.some((r) => r.fields.includes("reading"))).toBe(false);
    const full = search("load-bearing", { includeMembers: true, limit: 500 });
    expect(full.results.some((r) => r.fields.includes("reading"))).toBe(true);
  });
  it("limits a search to one text or one kind of text", () => {
    const one = search("spanda", { includeMembers: false, text: "spandasamdoha", limit: 500 });
    expect(one.results.every((r) => r.slug === "spandasamdoha")).toBe(true);
    const sa = search("spanda", { includeMembers: false, field: "sanskrit", limit: 500 });
    expect(sa.results.every((r) => r.fields.length === 1 && r.fields[0] === "sanskrit")).toBe(true);
  });
  it("gives every theme something to find", () => {
    for (const t of allThemes()) expect(search(`theme:${t.slug}`, { includeMembers: false }).total, t.slug).toBeGreaterThan(0);
  });
  it("indexes every live text", () => {
    expect(new Set(searchIndex().map((d) => d.slug)).size).toBe(15);
  });
});
