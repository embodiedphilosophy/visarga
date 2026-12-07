import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { mvvAllText, mvvHubAllText, parseMalinivijayavarttika, parseMvvHub } from "./malinivijayavarttika";

const md = readFileSync("content/source/malinivijayavarttika-1-visarga-edition.md", "utf8");
const parsed = parseMalinivijayavarttika(md);
const verses = parsed.divisions.flatMap((d) => d.sections.flatMap((s) => s.verses));
const flat = (s: string) => s.replace(/[*\s]+/g, "");

describe("Mālinīvijayavārttika Kāṇḍa I, Visarga translation", () => {
  it("reads 1,132 verses in 52 divisions and 125 sections: 1.1–1.1135, without the three the print lacks", () => {
    expect(parsed.divisions).toHaveLength(52);
    expect(parsed.divisions.reduce((a, d) => a + d.sections.length, 0)).toBe(125);
    expect(verses).toHaveLength(1132);
    expect(verses[0].n).toBe(1);
    expect(verses.at(-1)!.n).toBe(1135);
    expect(verses.some((v) => v.n >= 594 && v.n <= 596)).toBe(false);
  });
  it("reads the sigla, the colophon, the corrections register and the open questions", () => {
    expect(parsed.sigla.map((s) => s[0])).toEqual(["M", "Kfn", "S", "em.", "conj."]);
    expect(parsed.colophon.devanagari).toMatch(/^इति श्रीमन्महामाहेश्वर/);
    expect(parsed.corrections.items.length).toBe(95);
    expect(parsed.questions.length).toBe(105);
  });
  it("keeps 160 apparatus entries, each in its own verse, with every kind and status", () => {
    const app = verses.flatMap((v) => v.apparatus);
    expect(app).toHaveLength(160);
    expect(new Set(app.map((a) => a.kind))).toEqual(new Set(["variant", "construal", "crux", "division", "kfn-adopted"]));
    expect(app.filter((a) => a.status === "open").length).toBe(60);
    expect(app.flatMap((a) => a.renderings).some((r) => r.status === "alternative" && r.basis === "M S")).toBe(true);
    for (const v of verses) for (const a of v.apparatus) expect(a.segment).toBe(`mvv.1.${v.n}`);
  });
  it("checks the Sanskrit: lemmas, corrections and the Devanāgarī against the IAST", () => {
    // what remains is sandhi at a lemma's edge, a correction made up of several fragments, or a lacuna
    expect(parsed.report.lemmasNotFound).toEqual(["mvv.1.159-a1", "mvv.1.212-a1", "mvv.1.609-a1", "mvv.1.662-a1", "mvv.1.808-a1"]);
    expect(parsed.report.correctionsNotFound.length).toBeLessThanOrEqual(7);
    expect(parsed.report.devanagariMismatch).toEqual(["1.351", "1.620"]);
  });
  it("holds every paragraph of the document, unchanged, and nothing else", () => {
    const held = new Set(mvvAllText(parsed).map(flat));
    const heads = new Set([flat(parsed.title), ...parsed.divisions.flatMap((d) => [flat(d.title), ...d.sections.map((s) => flat(s.title))])]);
    const FENCE = "`".repeat(3);
    const stripped = md.replace(new RegExp(`${FENCE}yaml\\n[\\s\\S]*?${FENCE}`, "g"), "");
    for (const raw of stripped.split(/\n{2,}/)) {
      const t = raw.trim().replace(/^- /, "");
      if (!t || /^#{1,3} /.test(t) || /^\*\*(1\.\d+|Notes\.|Apparatus\*\*)/.test(t) || /^\|/.test(t) || /^Visarga translation ·/.test(t) || /^Part of a three-doc edition/.test(t)) {
        // a verse number, a "Notes." label, an apparatus label, a table row, a heading, the status line
        if (/^\*\*Notes\.\*\*\s*\S/.test(t)) expect(held.has(flat(t.replace(/^\*\*Notes\.\*\*\s*/, ""))), `not held: ${t.slice(0, 60)}`).toBe(true);
        continue;
      }
      expect(held.has(flat(t)) || heads.has(flat(t)), `not held: ${t.slice(0, 60)}`).toBe(true);
    }
  });
});

const md2 = readFileSync("content/source/malinivijayavarttika-2-visarga-edition.md", "utf8");
const k2 = parseMalinivijayavarttika(md2, 2);
const verses2 = k2.divisions.flatMap((d) => d.sections.flatMap((s) => s.verses));
const hubMd = readFileSync("content/source/malinivijayavarttika-hub-visarga-edition.md", "utf8");
const hub = parseMvvHub(hubMd);

describe("Mālinīvijayavārttika Kāṇḍa II, Visarga translation", () => {
  it("reads 335 verses, 2.1–2.335, in 15 divisions and 37 sections", () => {
    expect(k2.kanda).toBe(2);
    expect(k2.divisions).toHaveLength(15);
    expect(k2.divisions.reduce((a, d) => a + d.sections.length, 0)).toBe(37);
    expect(verses2).toHaveLength(335);
    expect(verses2[0].n).toBe(1);
    expect(verses2.at(-1)!.n).toBe(335);
  });
  it("keeps the colophon (IAST and English, no Devanāgarī), 20 apparatus entries, 35 corrections and 29 open questions", () => {
    expect(k2.colophon.devanagari).toBe("");
    expect(k2.colophon.iast).toMatch(/dvitīyaḥ kāṇḍaḥ \|\|$/);
    const app = verses2.flatMap((v) => v.apparatus);
    expect(app).toHaveLength(20);
    expect(new Set(app.map((a) => a.kind))).toEqual(new Set(["correction", "variant"]));
    for (const v of verses2) for (const a of v.apparatus) expect(a.segment).toBe(`mvv.2.${v.n}`);
    expect(k2.corrections.items).toHaveLength(35);
    expect(k2.questions).toHaveLength(29);
  });
  it("checks the Sanskrit: one lemma not found, two Devanāgarī that differ from the IAST", () => {
    expect(k2.report.lemmasNotFound).toEqual(["mvv.2.194-a1"]);
    expect(k2.report.devanagariMismatch).toEqual(["2.11", "2.334"]);
  });
  it("holds every verse and note of the document, unchanged", () => {
    const held = new Set(mvvAllText(k2).map(flat));
    const FENCE = "`".repeat(3);
    const stripped = md2.replace(new RegExp(`${FENCE}yaml\\n[\\s\\S]*?${FENCE}`, "g"), "");
    for (const raw of stripped.split(/\n{2,}/)) {
      const t = raw.trim().replace(/^- /, "");
      if (!t || /^#{1,3} /.test(t) || /^\*\*(2\.\d+|Notes\.|Apparatus\*\*|Sigla\.)/.test(t) || /^(Visarga translation ·|Part of a three-doc edition|This document translates)/.test(t)) {
        if (/^\*\*Notes\.\*\*\s*\S/.test(t)) expect(held.has(flat(t.replace(/^\*\*Notes\.\*\*\s*/, ""))), `not held: ${t.slice(0, 60)}`).toBe(true);
        continue;
      }
      expect(held.has(flat(t)) || [...k2.divisions.flatMap((d) => [flat(d.title), ...d.sections.map((s) => flat(s.title))])].includes(flat(t)), `not held: ${t.slice(0, 60)}`).toBe(true);
    }
  });
});

describe("Mālinīvijayavārttika, front matter, registers and indexes", () => {
  it("reads the introduction, the witnesses and conventions, and the outline of both kāṇḍas", () => {
    expect(hub.intro).toHaveLength(3);
    expect(hub.witnesses.rows.map((r) => r[0].replace(/\*/g, ""))).toEqual(["Siglum", "M", "S", "Kfn"]);
    expect(hub.witnesses.conventions).toHaveLength(5);
    expect(hub.outline.map((g) => g.items.length)).toEqual([52, 15]);
  });
  it("holds one register of 130 corrections (95 + 35), with the questions, a glossary of 32 terms and the index", () => {
    expect(hub.corrections.items).toHaveLength(130);
    expect(hub.corrections.items.filter((c) => c.segment.startsWith("mvv.1.")).length).toBe(95);
    expect(hub.corrections.items.filter((c) => c.segment.startsWith("mvv.2.")).length).toBe(35);
    expect(hub.questions.groups.map((g) => g.title)).toEqual(["Resolved in the December 2026 checks", "Partly resolved", "Still open: sources and identifications", "Still open: readings", "Still open: interpretation"]);
    expect(hub.glossary.rows).toHaveLength(32);
    expect(hub.index.groups.map((g) => g.title)).toEqual(["Scriptures", "Abhinavagupta and his tradition", "Other works", "Schools argued with"]);
  });
  it("holds every paragraph of the document that the site shows", () => {
    const held = new Set(mvvHubAllText(hub).map(flat));
    for (const raw of hubMd.replace(/```yaml\n[\s\S]*?```/g, "").split(/\n{2,}/)) {
      const t = raw.trim().replace(/^- /, "");
      if (!t || /^#{1,3} /.test(t) || /^\|/.test(t) || /^Front matter, registers and indexes ·/.test(t) || /^The section titles are those used in the verse docs/.test(t)) continue;
      expect(held.has(flat(t)), `not held: ${t.slice(0, 60)}`).toBe(true);
    }
  });
});
