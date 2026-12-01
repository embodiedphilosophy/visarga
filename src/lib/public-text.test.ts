import { describe, expect, it } from "vitest";
import { publicDescription, publicLoci, publicNotes } from "./public-text";
import { sutras } from "./heart";
import { rasaParts, rasaSections } from "./rasa";
import { plain } from "../import/manuscript";

describe("what the public text leaves out", () => {
  it("drops notes that point to the handout and keeps the anchors of the rest", () => {
    const n = publicNotes(["a Tasting Together handout note", "keep me"], [1, 2]);
    expect(n).toEqual([{ text: "keep me", after: 2 }]);
  });
  it("drops handout sentences from a description", () => {
    expect(publicDescription("First sentence. This is where the Tasting Together handout depends. Last one.")).toBe("First sentence. Last one.");
  });
  it("cuts the Catechism clause from parallels and nothing before it", () => {
    const loci = sutras().map((s) => plain(publicLoci(s.loci)));
    for (const l of loci) expect(l).not.toMatch(/Catechism/);
    const one = plain(publicLoci(sutras()[0].loci));
    expect(one.startsWith("ĪPK 1.1.2–3; 1.5.11")).toBe(true);
    expect(one.endsWith(".")).toBe(true);
  });
  it("leaves nothing about the handout in the public Rasa-sūtra", () => {
    const all = rasaSections().flatMap((s) => publicNotes(s.notes, s.noteAfter).map((n) => n.text)).join(" ") + rasaParts().map((p) => publicDescription(p.description)).join(" ");
    expect(all).not.toMatch(/Tasting Together/);
  });
});
