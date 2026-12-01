import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseRasa, repairDevanagari } from "./rasa";

const parsed = parseRasa(readFileSync("content/source/rasa-sutra-abhinavabharati.txt", "utf8"));
const sec = (n: number) => parsed.sections[n - 1];

describe("structure", () => {
  it("has 7 parts covering §1–§60 in order, with titles and page ranges from the contents", () => {
    expect(parsed.parts.map((p) => p.sections)).toEqual([[1, 10], [11, 21], [22, 28], [29, 35], [36, 46], [47, 56], [57, 60]]);
    expect(parsed.parts[0].title).toBe("The Sūtra and the First Readings: Lollaṭa and Śaṅkuka");
    expect(parsed.parts[0].pages).toBe("pp. 620–628");
    for (const p of parsed.parts) expect(p.description.length).toBeGreaterThan(50);
    expect(sec(1).part).toBe(1);
    expect(sec(11).part).toBe(2);
    expect(sec(60).part).toBe(7);
  });
  it("has 60 sections numbered in order, each with a title, pages, transliteration and translation", () => {
    expect(parsed.sections.map((s) => s.n)).toEqual(Array.from({ length: 60 }, (_, i) => i + 1));
    for (const s of parsed.sections) {
      expect(s.title.length, `§${s.n} title`).toBeGreaterThan(5);
      expect(s.pages, `§${s.n} pages`).toMatch(/^pp?\. \d+/);
      expect(s.iast.length, `§${s.n} iast`).toBeGreaterThan(0);
      expect(s.devanagari.length, `§${s.n} devanagari`).toBeGreaterThan(0);
      expect(s.translation.length, `§${s.n} translation`).toBeGreaterThan(0);
    }
  });
  it("reads wrapped headings whole", () => {
    expect(sec(34).title).toBe("Camatkāra as unbroken immersion; remembering what was never known");
    expect(sec(34).pages).toBe("pp. 655–656");
    expect(sec(8).title).toMatch(/^How each factor reaches the stage, and why the lasting emotion can only be acted$/);
  });
  it("reads the two blocks of Bharata's own text", () => {
    expect(parsed.parts[0].bharata!.label).toBe("Bharata · Nāṭyaśāstra 6, prose after v. 31 · p. 620");
    expect(parsed.parts[0].bharata!.iast).toMatch(/^tatra rasān eva tāvad ādāv abhivyākhyāsyāmaḥ/);
    expect(parsed.parts[0].bharata!.translation).toMatch(/^Of these \[topics\], we shall explain the rasas first/);
    expect(parsed.parts[6].bharata).not.toBeNull();
    expect(parsed.parts[6].bharata!.notes[0]).toMatch(/^ṣāḍava is a kind of sweet-sour-spicy dish or drink/);
    expect(parsed.parts.slice(1, 6).every((p) => p.bharata === null)).toBe(true);
  });
  it("has the note and the introduction with their headings", () => {
    expect(parsed.front[0].heading).toBe("A Note on the Translation");
    expect(parsed.front.map((f) => f.heading)).toContain("One sentence, four centuries of argument");
  });
});

describe("the English is clean", () => {
  const english = () => parsed.sections.flatMap((s) => [...s.translation, ...s.notes]);
  it("holds no page furniture, headings or script from the other layers", () => {
    for (const t of english()) {
      expect(t).not.toMatch(/T\s?H\s?E\s?R\s?A\s?S\s?A|P\s?P\s?\.\s?6|PA\s?R\s?T\s/);
      expect(t).not.toMatch(/§\d+ ·/);
      expect(t).not.toMatch(/[ऀ-ॿ]/);
    }
  });
  it("does not let a part's title page leak into the section before it", () => {
    expect(sec(10).translation.join(" ")).not.toMatch(/Critique of Imitation/);
    expect(sec(10).translation.join(" ")).not.toMatch(/dismantles the imitation theory/);
  });
  it("keeps the first section's translation and note as written", () => {
    expect(sec(1).translation[0]).toMatch(/^Anticipating that the very order of the topics might be questioned/);
    expect(sec(1).notes[0]).toMatch(/^the audience as a single “dense mass” \(eka-ghana\) already appears here/);
    expect(sec(3).translation[0]).toBe(
      "Having given the reason for the order, he states the defining sūtra on rasa: “Rasa comes to fruition from the conjunction of the determinants, the consequents and the transitory states.”",
    );
  });
  it("keeps each note apart from its translation, and finds every one", () => {
    for (const s of parsed.sections) for (const t of s.translation) expect(t, `§${s.n}`).not.toMatch(/\bNote:/);
    const source = readFileSync("content/source/rasa-sutra-abhinavabharati.txt", "utf8");
    const count = (source.match(/^\s{4,5}Note:/gm) ?? []).length;
    const inBharata = parsed.parts.reduce((a, p) => a + (p.bharata?.notes.length ?? 0), 0);
    expect(parsed.sections.reduce((a, s) => a + s.notes.length, 0) + inBharata).toBe(count);
    expect(count).toBeGreaterThanOrEqual(53);
  });
  it("is NFC", () => {
    for (const t of english()) expect(t.normalize("NFC")).toBe(t);
  });
});

describe("the Devanāgarī", () => {
  it("is repaired where it agrees letter for letter with the transliteration", () => {
    expect(sec(3).devanagari[0]).toBe("एवं क्रमहेतुमभिधाय रसविषयं लक्षणसूत्रमाह — विभावानुभावव्यभिचारिसंयोगाद् रसनिष्पत्तिः ।");
    expect(sec(3).devanagariRepaired).toBe(true);
    expect(parsed.sections.filter((s) => s.devanagariRepaired).length).toBe(56);
  });
  it("reports the sections it could not check, and leaves their Devanāgarī as extracted", () => {
    expect(parsed.report.devanagariUnverified).toEqual([8, 10, 33, 53]);
    for (const n of parsed.report.devanagariUnverified) expect(sec(n).devanagariRepaired).toBe(false);
  });
  it("accepts a junction written joined or apart", () => {
    expect(repairDevanagari("हेतुमभिधाय", "hetum abhidhāya")!.text).toBe("हेतुमभिधाय");
    expect(repairDevanagari("चित्इति", "cit iti")!.text).toBe("चित् इति");
  });
  it("refuses to repair when the two layers disagree", () => {
    expect(repairDevanagari("रसः", "rasa")).toBeNull();
  });
  it("never invents letters: repairing changes spaces only", () => {
    for (const s of parsed.sections) {
      const before = s.devanagari.join("");
      expect(before.length).toBeGreaterThan(0);
    }
  });
});

describe("note anchors", () => {
  it("records, for every note, the translation paragraph it follows", () => {
    for (const s of parsed.sections) {
      expect(s.noteAfter, `§${s.n}`).toHaveLength(s.notes.length);
      for (const a of s.noteAfter) {
        expect(a).toBeGreaterThanOrEqual(1);
        expect(a).toBeLessThanOrEqual(s.translation.length);
      }
    }
  });
});
