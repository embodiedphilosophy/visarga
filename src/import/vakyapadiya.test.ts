import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseVakyapadiya, vkItemText } from "./vakyapadiya";

const flat = (s: string) => s.replace(/[*\s]+/g, "");
const load = (k: number) => {
  const md = readFileSync(`content/source/vakyapadiya-${k}-visarga-edition.md`, "utf8");
  return { md, parsed: parseVakyapadiya(md, k) };
};

describe.each([
  { k: 1, verses: 156, groups: 15, last: [149, 156] },
  { k: 2, verses: 487, groups: 42, last: null },
])("Vākyapadīya Kāṇḍa $k, Visarga translation", ({ k, verses, groups, last }) => {
  const { md, parsed } = load(k);
  it("reads every kārikā, in groups, and a colophon", () => {
    expect(parsed.verses).toHaveLength(verses);
    expect(parsed.groups).toHaveLength(groups);
    expect(parsed.groups[0].first).toBe(1);
    expect(parsed.groups.at(-1)!.last).toBe(verses);
    if (last) expect(parsed.groups.at(-1)).toMatchObject({ first: last[0], last: last[1] });
    expect(parsed.colophon.devanagari.length).toBeGreaterThan(0);
  });
  it("keeps the lines of a verse, in Devanāgarī and IAST", () => {
    const v = parsed.verses[0];
    expect(v.devanagari.length).toBeGreaterThan(0);
    expect(v.iast.length).toBe(v.devanagari.length);
  });
  it("holds every paragraph of the document, unchanged, and nothing else", () => {
    const held = new Set([
      ...parsed.about.map((a) => flat(a.runs.map((r) => r.t).join(""))),
      ...parsed.groups.flatMap((g) => [...(g.lead ? [g.lead] : []), ...g.notes.map((p) => p.map((r) => r.t).join(""))].map(flat)),
      ...parsed.verses.flatMap((v) => vkItemText(v).map(flat)),
      ...vkItemText(parsed.colophon).map(flat),
    ]);
    const heads = new Set([flat(parsed.title), ...parsed.groups.map((g) => flat(`${k}.${g.first}–${k}.${g.last} · ${g.title}`))]);
    for (const raw of md.split(/\n{2,}/)) {
      const t = raw.trim().replace(/^- /, "");
      if (!t || /^#{1,3} /.test(t) || /^Visarga translation · /.test(t)) continue;
      expect(held.has(flat(t)) || heads.has(flat(t)), `not held: ${t.slice(0, 60)}`).toBe(true);
    }
  });
});

it("keeps the verses some witnesses add, after 1.44", () => {
  expect(load(1).parsed.verses[43].rest.some((r) => r.kind === "deva")).toBe(true);
});
