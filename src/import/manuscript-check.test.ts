import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { checkManuscript } from "./manuscript-check";

describe("manuscript check", () => {
  it("passes the Heart manuscript", () => {
    expect(checkManuscript(readFileSync("content/source/manuscript.md", "utf8"))).toEqual([]);
  });
  it("passes the template", () => {
    expect(checkManuscript(readFileSync("public/templates/visarga-translation-template.md", "utf8"))).toEqual([]);
  });
  it("reports what is wrong", () => {
    const bad = "# T — Edition 1 manuscript\n\n# Part One\n\n### Sūtra 2\n\n**Rendering:** x\n**Colour:** y\n";
    const msgs = checkManuscript(bad).map((i) => i.message).join("\n");
    expect(msgs).toMatch(/Front matter/);
    expect(msgs).toMatch(/out of order/);
    expect(msgs).toMatch(/Unknown field/);
    expect(msgs).toMatch(/no \*\*Transliteration:\*\*/);
  });
});
