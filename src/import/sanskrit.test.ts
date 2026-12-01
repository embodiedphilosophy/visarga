import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { gapsBySegment, parseEtext } from "./sanskrit";

const source = readFileSync("content/source/M00350-etext.txt", "utf8");
const parsed = parseEtext(source);
const seg = (key: string) => parsed.segments.find((s) => s.key === key)!;

describe("structure", () => {
  it("has opening, two maṅgala verses, intro, 20 sūtras and the colophon parts", () => {
    const keys = parsed.segments.map((s) => s.key);
    expect(keys).toEqual([
      "ph.opening", "ph.mangala.1", "ph.mangala.2", "ph.intro",
      ...Array.from({ length: 20 }, (_, i) => `ph.${i + 1}`),
      "ph.colophon.1", "ph.colophon.2", "ph.colophon",
    ]);
  });
  it("gives every sūtra a verse line and a commentary", () => {
    for (let n = 1; n <= 20; n++) {
      expect(seg(`ph.${n}`).verse!.text.length).toBeGreaterThan(5);
      expect(seg(`ph.${n}`).commentary!.text.length).toBeGreaterThan(100);
    }
  });
});

describe("gaps", () => {
  it("finds exactly the 20 transcription gaps the general editor listed", () => {
    expect(parsed.gapCount).toBe(20);
    expect(gapsBySegment(parsed)).toEqual({
      "ph.intro": 1, "ph.3": 2, "ph.5": 1, "ph.7": 4, "ph.8": 1, "ph.9": 2,
      "ph.10": 1, "ph.12": 2, "ph.15": 1, "ph.16": 1, "ph.18": 1, "ph.20": 2, "ph.colophon": 1,
    });
  });
  it("prints each gap as […] and keeps what survives of a swallowed reading as a note", () => {
    const intro = seg("ph.intro").verse!;
    expect(intro.text).toContain("śaktipātonmiṣita[…] katicit");
    const tail = intro.notes.find((n) => n.kind === "gap-tail")!;
    expect(tail.groups[0].text).toBe("śaktipātavaśonmiṣatpārameśvareti pāṭhaḥ");
    expect(tail.groups[1]).toEqual({ sigla: ["g"], text: "samāveśābhilāṣāḥ iti pāṭhaḥ" });
  });
});

describe("corrections", () => {
  it("applies the three listed by the general editor", () => {
    expect(seg("ph.mangala.1").verse!.text).toContain("paramārthāvabhāsine");
    expect(seg("ph.mangala.1").verse!.text).not.toContain("paramarthā");
    expect(seg("ph.8").verse!.text).toBe("tadbhūmikāḥ sarvadarśanasthitayaḥ");
    expect(seg("ph.11").verse!.text).toBe("ābhāsanaraktivimarśanabījāvasthāpanavilāpanatastāni");
  });
  it("records them, plus the page-number repair and the sūtra 7 footnote repair", () => {
    expect(parsed.corrections.map((c) => `${c.segment}:${c.kind}`).sort()).toEqual([
      "pages:page-number", "ph.11:restoration", "ph.7:repair", "ph.8:emendation", "ph.mangala.1:emendation",
    ]);
  });
  it("does not count the sūtra 11 damage as a gap", () => {
    expect(gapsBySegment(parsed)["ph.11"]).toBeUndefined();
  });
});

describe("text hygiene", () => {
  const blocks = parsed.segments.flatMap((s) => [s.introduction, s.verse, s.commentary].filter(Boolean));
  it("leaves no raw markers behind", () => {
    for (const b of blocks) {
      expect(b!.text.replaceAll("[…]", "")).not.toMatch(/##|[\[\]]|⟪|⟫|\|\|\s*\d+\s*\|\|/);
    }
  });
  it("is NFC", () => {
    for (const b of blocks) expect(b!.text.normalize("NFC")).toBe(b!.text);
  });
  it("keeps note anchors and page offsets inside their text", () => {
    for (const b of blocks) {
      for (const n of b!.notes) expect(n.anchor).toBeLessThanOrEqual(b!.text.length);
      for (const p of b!.pages) expect(p.offset).toBeLessThanOrEqual(b!.text.length);
    }
  });
  it("joins line-break hyphens and the one mid-word break in sūtra 2", () => {
    expect(seg("ph.2").verse!.text).toBe("svecchayā svabhittau viśvamunmīlayati");
    expect(seg("ph.5").verse!.text).toBe("citireva cetanapadādavarūḍhā cetyasaṃkocinī cittam");
    expect(seg("ph.13").verse!.text).toBe("tatparijñāne cittameva antarmukhībhāvena cetanapadādhyārohāt citiḥ");
  });
  it("moves the e-text's closing notice out of the text", () => {
    expect(parsed.footer).toMatch(/private study/);
    expect(seg("ph.colophon").verse!.text).not.toMatch(/private study/);
  });
});

describe("pages", () => {
  it("runs 1 to 54 in order, with the corrupted 8 repaired to 26", () => {
    const all = parsed.segments
      .flatMap((s) => [s.introduction, s.verse, s.commentary].filter(Boolean))
      .flatMap((b) => b!.pages.map((p) => p.n));
    const seen = [...new Set(all)];
    expect(seen[0]).toBe(1);
    expect(seen.at(-1)).toBe(54);
    expect(seen).toEqual([...seen].sort((a, b) => a - b));
    expect(seen).toContain(26);
  });
});

describe("apparatus", () => {
  it("parses variants with their sigla", () => {
    const v = seg("ph.mangala.2").verse!.notes[0];
    expect(v.kind).toBe("variant");
    expect(v.groups[0].sigla).toEqual(["k", "kh", "g"]);
  });
  it("only ever uses the four sigla k, kh, g, ṅ", () => {
    const allowed = new Set(["k", "kh", "g", "ṅ"]);
    for (const s of parsed.segments) {
      for (const b of [s.introduction, s.verse, s.commentary]) {
        for (const n of b?.notes ?? []) {
          if (n.kind === "ksts") continue;
          for (const g of n.groups) for (const sg of g.sigla ?? []) expect(allowed.has(sg)).toBe(true);
        }
      }
    }
  });
});
