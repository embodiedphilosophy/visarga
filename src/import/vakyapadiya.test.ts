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

describe("Vākyapadīya Kāṇḍa III, Visarga translation", () => {
  const { md, parsed } = load(3);
  it("reads 1,323 kārikās in fourteen samuddeśas, numbered within each, and a colophon", () => {
    expect(parsed.verses).toHaveLength(1323);
    expect(parsed.groups.map((g) => g.last)).toEqual([106, 18, 88, 3, 9, 28, 167, 64, 114, 9, 32, 27, 31, 627]);
    expect(parsed.groups.map((g) => g.s)).toEqual(Array.from({ length: 14 }, (_, i) => i + 1));
    expect(parsed.colophon.devanagari[0]).toMatch(/^॥ इति/);
    expect(parsed.colophon.english.length).toBeGreaterThan(0);
    // the colophon does not stay with the last verse
    expect(parsed.verses.at(-1)!.rest.some((r) => r.lines?.[0]?.startsWith("॥ इति"))).toBe(false);
  });
  it("records the printed page each verse stands on, and keeps notes under page markers", () => {
    expect(parsed.verses[0]).toMatchObject({ s: 1, n: 1, pages: "p. 58" });
    expect(parsed.verses.find((v) => v.s === 1 && v.n === 51)!.before!.length).toBeGreaterThan(0);
  });
  it("holds every paragraph of the document, unchanged, and nothing else", () => {
    const held = new Set([
      ...parsed.about.map((a) => flat(a.runs.map((r) => r.t).join(""))),
      ...parsed.groups.flatMap((g) => g.notes.map((p) => flat(p.map((r) => r.t).join("")))),
      ...parsed.verses.flatMap((v) => [...(v.before ?? []).map((p) => flat(p.map((r) => r.t).join(""))), ...vkItemText(v).map(flat)]),
      // the colophon was printed as one paragraph: Devanāgarī, then its English
      flat(vkItemText(parsed.colophon).slice(0, 3).join("")), ...vkItemText(parsed.colophon).slice(3).map(flat),
    ]);
    const heads = new Set([flat(parsed.title), ...parsed.groups.map((g) => flat(`3.${g.s} ${g.title}`))]);
    for (const raw of md.split(/\n{2,}/)) {
      const t = raw.trim().replace(/^- /, "");
      if (!t || /^#{1,3} /.test(t)) continue;
      expect(held.has(flat(t)) || heads.has(flat(t)), `not held: ${t.slice(0, 60)}`).toBe(true);
    }
  });
});

it("keeps the verses some witnesses add, after 1.44", () => {
  expect(load(1).parsed.verses[43].rest.some((r) => r.kind === "deva")).toBe(true);
});
