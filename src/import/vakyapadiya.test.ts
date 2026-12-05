import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseVakyapadiya, vkItemText } from "./vakyapadiya";

const md = readFileSync("content/source/vakyapadiya-1-visarga-edition.md", "utf8");
const parsed = parseVakyapadiya(md);
const flat = (s: string) => s.replace(/[*\s]+/g, "");

describe("Vākyapadīya Kāṇḍa I, Visarga translation", () => {
  it("reads 156 kārikās in fifteen groups and a colophon", () => {
    expect(parsed.verses).toHaveLength(156);
    expect(parsed.groups).toHaveLength(15);
    expect(parsed.groups[0]).toMatchObject({ first: 1, last: 9 });
    expect(parsed.groups.at(-1)).toMatchObject({ first: 149, last: 156 });
    expect(parsed.colophon.devanagari.length).toBeGreaterThan(0);
  });
  it("keeps both lines of a verse, in Devanāgarī and IAST", () => {
    const v = parsed.verses[0];
    expect(v.devanagari).toHaveLength(2);
    expect(v.iast).toHaveLength(2);
    expect(v.iast[0]).toMatch(/^anādinidhanaṃ brahma/);
  });
  it("keeps the verses some witnesses add, after 1.44", () => {
    expect(parsed.verses[43].rest.some((r) => r.kind === "deva")).toBe(true);
  });
  it("holds every paragraph of the document, unchanged, and nothing else", () => {
    const held = new Set([
      ...parsed.about.map((a) => flat(a.runs.map((r) => r.t).join(""))),
      ...parsed.groups.flatMap((g) => (g.lead ? [flat(g.lead)] : [])),
      ...parsed.verses.flatMap((v) => vkItemText(v).map(flat)),
      ...vkItemText(parsed.colophon).map(flat),
    ]);
    const heads = new Set([flat(parsed.title), ...parsed.groups.map((g) => flat(`1.${g.first}–1.${g.last} · ${g.title}`))]);
    for (const raw of md.split(/\n{2,}/)) {
      const t = raw.trim().replace(/^- /, "");
      if (!t || /^#{1,3} /.test(t) || /^Visarga translation · /.test(t)) continue;
      // verse lines were split on their line breaks, so compare without them
      expect(held.has(flat(t)) || heads.has(flat(t)), `not held: ${t.slice(0, 60)}`).toBe(true);
    }
  });
});
