import { describe, expect, it } from "vitest";
import { verseLines } from "./verse";

describe("verseLines", () => {
  it("breaks IAST after each | and ||, keeping the verse number with its ||", () => {
    expect(verseLines("evam etac chiro-netra | karma lakṣaṇa-saṃyuktam || 1 || hastādīnāṃ pravakṣyāmi | karma nāṭyaprayojakam || 2 ||")).toBe(
      "evam etac chiro-netra |\nkarma lakṣaṇa-saṃyuktam || 1 ||\nhastādīnāṃ pravakṣyāmi |\nkarma nāṭyaprayojakam || 2 ||",
    );
  });
  it("breaks Devanāgarī after each । and ॥", () => {
    expect(verseLines("एवमेतच्छिरोनेत्र । कर्म लक्षण ॥ १ ॥ हस्तादीनां प्रवक्ष्यामि । कर्म ॥ २ ॥")).toBe("एवमेतच्छिरोनेत्र ।\nकर्म लक्षण ॥ १ ॥\nहस्तादीनां प्रवक्ष्यामि ।\nकर्म ॥ २ ॥");
  });
  it("leaves prose, and text with no double stroke, alone", () => {
    const prose = `${"śikharam āha asyaiva ceti ".repeat(10)}| ${"punarmuṣṭigrahaṇaṃ ".repeat(10)}||`;
    expect(verseLines(prose)).toBe(prose);
    expect(verseLines("a | b | c")).toBe("a | b | c");
  });
});
