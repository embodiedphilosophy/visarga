import { describe, expect, it } from "vitest";
import { allPassages, currentVersion, isPassage, loadPassage, parsePassageId, passageId, staleTexts } from "./passages";

describe("passages", () => {
  it("name a unit of a live text, as <slug>/<key>, and nothing else", () => {
    expect(parsePassageId("abhinavabharati/9.3")).toEqual({ slug: "abhinavabharati", key: "9.3" });
    expect(parsePassageId("kiranatantra/1.20ab")).toEqual({ slug: "kiranatantra", key: "1.20ab" });
    for (const bad of ["abhinavabharati/front/note", "yogasutra/9.9", "nosuchtext/1", "yogasutra", "/1.1", 7, null]) expect(parsePassageId(bad), String(bad)).toBeNull();
    expect(isPassage("yogasutra", "1.2")).toBe(true);
    expect(isPassage("yogasutra", "front/about")).toBe(false);
  });
  it("cover every unit of every live text exactly once", () => {
    const all = allPassages();
    expect(all.length).toBeGreaterThan(2000);
    expect(new Set(all.map(passageId)).size).toBe(all.length);
    for (const r of all.slice(0, 5)) expect(parsePassageId(passageId(r))).toEqual(r);
  });
  it("load the Sanskrit, the translation, the notes and the citation a reader sees", () => {
    const p = loadPassage("yogasutra", "1.2")!;
    expect(p.devanagari.length).toBeGreaterThan(0);
    expect(p.iast.join(" ")).toMatch(/yoga/i);
    expect(p.hasTranslation).toBe(true);
    expect(p.translation.join(" ")).not.toMatch(/<|&amp;/);
    expect(p.commentary.length).toBeGreaterThan(0);
    expect(p.citation).toContain("/t/yogasutra/1.2");
    expect(p.bibtex).toContain("@");
    expect(p.version).toBe(currentVersion("yogasutra"));
    const kt = loadPassage("kiranatantra", "1.2")!;
    expect(kt.translation.length).toBeGreaterThan(1);
    expect(loadPassage("abhinavabharati", "9.3")!.label).toMatch(/^Section 9\.3|9\.3/);
  });
  it("load every passage of every live text without failing", () => {
    for (const r of allPassages()) {
      const p = loadPassage(r.slug, r.key);
      expect(p, passageId(r)).not.toBeNull();
      // the chapter 6 divider of the Abhinavabhāratī (6.8) has no Sanskrit of its own
      if (passageId(r) !== "abhinavabharati/6.8") expect(p!.devanagari.length + p!.iast.length, passageId(r)).toBeGreaterThan(0);
      expect(p!.citation, passageId(r)).toContain(`/t/${r.slug}/`);
    }
  }, 120_000);
  it("say which texts of a document have a newer version", () => {
    expect(staleTexts({ yogasutra: currentVersion("yogasutra")! })).toEqual([]);
    expect(staleTexts({ yogasutra: "v0.0", nosuchtext: "v0.1" })).toEqual(["yogasutra"]);
  });
});
