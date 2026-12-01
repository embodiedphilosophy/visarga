import { describe, expect, it } from "vitest";
import { opening, sutra, sutras, toDevanagari, wordByWord } from "./heart";

describe("the Heart of Recognition view", () => {
  it("builds all 20 sūtras with English, Devanāgarī and a transliteration", () => {
    expect(sutras()).toHaveLength(20);
    for (const s of sutras()) {
      expect(s.iast.length).toBeGreaterThan(5);
      expect(s.devanagari).toMatch(/[ऀ-ॿ]/);
      expect(s.rendering.length).toBeGreaterThan(0);
      expect(s.reading.length).toBeGreaterThan(0);
    }
  });
  it("generates Devanāgarī from the e-text's own sūtra line, with the danda and the number", () => {
    expect(sutra(1)!.devanagari).toBe("चितिः स्वतन्त्रा विश्वसिद्धिहेतुः ॥ १ ॥");
    expect(sutra(2)!.devanagari).toBe("स्वेच्छया स्वभित्तौ विश्वमुन्मीलयति ॥ २ ॥");
    expect(sutra(20)!.devanagari.endsWith("शिवम् ॥ २० ॥")).toBe(true);
  });
  it("uses the corrected sūtra 8 and the sandhi of the e-text, not the divided transliteration", () => {
    expect(sutra(8)!.devanagari).toBe("तद्भूमिकाः सर्वदर्शनस्थितयः ॥ ८ ॥");
    expect(sutra(20)!.devanagari).toContain("चक्रेश्वरता");
    expect(sutra(20)!.iast).toContain("cakra-īśvaratā");
  });
  it("renders the avagraha", () => {
    expect(toDevanagari("channo'pi")).toBe("छन्नोऽपि");
  });
  it("pulls the variant readings from the apparatus, with their sigla and the word they belong to", () => {
    const v = sutra(1)!.variants;
    expect(v.length).toBeGreaterThan(5);
    const first = v.find((x) => x.lemma === "sthityātmani");
    expect(first).toBeDefined();
    expect(first!.sigla).toEqual(["kh", "ṅ"]);
    expect(first!.reading).toBe("sve cetyātmani");
    for (const x of v) expect(x.reading).not.toMatch(/pāṭhaḥ\s*$/);
  });
  it("records the printed pages each sūtra spans", () => {
    expect(sutra(1)!.pages).toEqual([2, 5]);
  });
  it("has the opening verses", () => {
    const o = opening();
    expect(o.invocation.devanagari).toContain("परमार्थावभासिने");
    expect(o.verse2.english).toHaveLength(2);
  });
  it("has the seed word-by-word for sūtra 1 only", () => {
    expect(wordByWord(1)!.rows).toHaveLength(5);
    expect(wordByWord(2)).toBeNull();
  });
});
