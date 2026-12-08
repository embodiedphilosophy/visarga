import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { gkAllText, parseGaudapadiya } from "./gaudapadiya";

const md = readFileSync("content/source/gaudapadiya-karika-visarga-edition.md", "utf8");
const parsed = parseGaudapadiya(md);
const flat = (s: string) => s.replace(/[*\s]+/g, "");

describe("Gauḍapādīya Kārikā with the Māṇḍūkya Upaniṣad, Visarga translation", () => {
  it("reads 12 Upaniṣad sections and 215 kārikās (29, 38, 48, 100) in the printed order", () => {
    expect(parsed.units).toHaveLength(227);
    expect(parsed.units.filter((u) => u.key.startsWith("mu."))).toHaveLength(12);
    expect([1, 2, 3, 4].map((p) => parsed.units.filter((u) => u.prakarana === p && !u.key.startsWith("mu.")).length)).toEqual([29, 38, 48, 100]);
    // the Upaniṣad is set among the kārikās: MU 1–6, K 1.1–9, MU 7, K 1.10–18, MU 8–11, K 1.19–23, MU 12, K 1.24–29
    const order = parsed.units.slice(0, 40).map((u) => u.key);
    expect(order.slice(0, 8)).toEqual(["mu.1", "mu.2", "mu.3", "mu.4", "mu.5", "mu.6", "1.1", "1.2"]);
    expect(order.indexOf("mu.7")).toBe(order.indexOf("1.9") + 1);
    expect(order.indexOf("mu.12")).toBe(order.indexOf("1.23") + 1);
  });
  it("keeps the lead-ins and the four colophons", () => {
    expect(parsed.units.filter((u) => u.lead).map((u) => u.key)).toEqual(["1.1", "1.10", "1.24", "2.1", "3.1", "4.1"]);
    expect(parsed.units.filter((u) => u.colophon).map((u) => u.key)).toEqual(["1.29", "2.38", "3.48", "4.100"]);
    expect(parsed.units.find((u) => u.key === "2.1")!.lead!.devanagari).toBe("द्वितीयं प्रकरणम् ।");
  });
  it("keeps 63 apparatus entries, each in the verse its locus names", () => {
    const app = parsed.units.flatMap((u) => u.apparatus);
    expect(app).toHaveLength(63);
    expect(new Set(app.map((a) => a.kind))).toEqual(new Set(["structure", "interpretation", "parallel", "terminology", "grammar", "orthography", "source", "variant"]));
    expect(parsed.units.find((u) => u.key === "1.6")!.apparatus.map((a) => a.id)).toEqual(["GK-A002"]);
    expect(parsed.units.find((u) => u.key === "mu.1")!.apparatus.map((a) => a.id)).toContain("GK-A001");
    expect(parsed.units.find((u) => u.key === "2.38")!.apparatus.map((a) => a.id)).toContain("GK-A021");
  });
  it("reads 17 instalments with their open questions, and the five decisions for the whole text", () => {
    expect(parsed.instalments).toHaveLength(17);
    expect(parsed.instalments.reduce((a, x) => a + x.questions.length, 0)).toBe(62);
    expect(parsed.decisions.items).toHaveLength(5);
  });
  it("checks the Sanskrit: what remains is sandhi at a lemma's edge, and one Devanāgarī that differs from the IAST", () => {
    expect(parsed.report.lemmasNotFound).toEqual(["GK-A018", "GK-A026", "GK-A032", "GK-A044", "GK-A052"]);
    // MU 1–2: the Devanāgarī joins words the IAST divides; 4.85: the IAST reads kṛtsāṃ where the Devanāgarī has कृत्स्नां
    expect(parsed.report.devanagariMismatch).toEqual(["mu.1", "mu.2", "4.85"]);
  });
  it("holds every paragraph of the document, unchanged", () => {
    const held = new Set(gkAllText(parsed).map(flat));
    const FENCE = "`".repeat(3);
    const stripped = md.replace(new RegExp(`${FENCE}yaml\\n[\\s\\S]*?${FENCE}`, "g"), "");
    for (const raw of stripped.split(/\n{2,}/)) {
      let t = raw.trim().replace(/^- /, "").replace(/^\d+\.\s+/, "");
      if (!t || /^#{1,3} /.test(t) || /^\*\*Open questions/.test(t)) continue;
      t = t.replace(/^\*\*Note\.\*\*\s*/, "");
      expect(held.has(flat(t)), `not held: ${t.slice(0, 70)}`).toBe(true);
    }
  });
});
