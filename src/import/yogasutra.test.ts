import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { parseYogasutra, ysAllText } from "./yogasutra";
import { plain } from "./manuscript";

const p = parseYogasutra(
  readFileSync("content/source/yogasutra-1-visarga-edition.md", "utf8"),
  readFileSync("content/source/yogasutra-2-visarga-edition.md", "utf8"),
);

describe("Yogasūtra importer", () => {
  it("reads all 195 sūtras in order, in four pādas", () => {
    expect(p.units).toHaveLength(195);
    for (const [pada, n] of [[1, 51], [2, 55], [3, 55], [4, 34]] as const) expect(p.units.filter((u) => u.pada === pada)).toHaveLength(n);
    expect(p.units[0].key).toBe("1.1");
    expect(p.units[194].key).toBe("4.34");
  });
  it("carries the second tab’s “(continued)” section on in the first tab’s last section", () => {
    const last = p.sections.find((s) => s.keys.includes("3.55"))!;
    expect(last.keys).toEqual(["3.53", "3.54", "3.55"]);
    expect(p.sections.flatMap((s) => s.keys)).toEqual(p.units.map((u) => u.key));
  });
  it("attaches the opening of a continuing section to the sūtra before", () => {
    expect(p.units.filter((u) => u.more.length).map((u) => u.key)).toEqual(["1.24", "2.13", "3.17"]);
  });
  it("keeps the benedictions with their notes", () => {
    expect(p.mangala.items).toHaveLength(2);
    expect(p.mangala.items[0].noteIds).toEqual([1, 2]);
  });
  it("sets every note against its place and marks it once", () => {
    expect(p.notes).toHaveLength(495);
    const marked = [...p.mangala.items.flatMap((m) => m.noteIds), ...p.units.flatMap((u) => u.noteIds)];
    expect(new Set(marked).size).toBe(marked.length);
    expect(marked).toHaveLength(973);
  });
  it("records the notes the editors’ document does not have (V429–V797 and V865–V973)", () => {
    expect(p.missingNotes).toHaveLength(478);
    expect(p.missingNotes[0]).toBe(429);
    expect(p.missingNotes.at(-1)).toBe(973);
    expect(p.missingNotes.filter((n) => n >= 798 && n <= 864)).toEqual([]);
  });
  it("pins the Devanāgarī that does not match its IAST letter for letter", () => {
    expect(p.report.devanagariMismatch).toEqual(["1.25.1", "1.25.3", "3.45.2", "4.16.2"]);
  });
  it("drops only the editors’ working lines", () => {
    expect(p.report.droppedParagraphs.map((d) => d.slice(0, 20))).toEqual(["Visarga draft editio", "# Part 2: Yogasūtras", "The first tab reache", "Continued from YS 3."]);
  });
  it("never rewords the English", () => {
    expect(plain(p.units[0].sutra.en)).toBe("Now, the instruction in yoga.");
    expect(ysAllText(p)).toContain("I bow to the bull-bannered one [Śiva]");
  });
});
