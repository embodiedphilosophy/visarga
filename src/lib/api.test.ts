import { describe, expect, it } from "vitest";
import { listTexts, llmsTxt, segmentMarkdownFor, rasaDoc, rasaMarkdown, segmentDocFor, search, segmentDoc, sutraDoc, sutraMarkdown, textDoc } from "./api";
import { sutra } from "./heart";
import { plain } from "../import/manuscript";

describe("the public API", () => {
  it("lists every text, and marks only the thirteen live texts as having content", () => {
    const all = listTexts();
    expect(all).toHaveLength(179);
    expect(all.filter((t) => t.hasContent).map((t) => t.slug).sort()).toEqual(["abhinavabharati", "maharthamanjari", "pratyabhijnahrdaya", "spandanirnaya", "spandasamdoha", "vatulanatha-sutras", "ajadapramatrsiddhi", "isvarasiddhi", "sambandhasiddhi", "nyayabindu", "nyayasutra", "vakyapadiya", "malinivijayavarttika", "gaudapadakarika", "yogasutra", "paratrisikavivarana", "kiranatantra"].sort());
  });
  it("serves the Kiraṇatantra: each verse with the Vṛtti on it, the variants, the chapter introductions and the glossary", () => {
    const d = segmentDocFor("kiranatantra", "1.20ab") as unknown as { root: { sanskrit: { iast: string } }[]; commentary: unknown[]; citation: string; chapter: { number: number } };
    expect(d.root).toHaveLength(1);
    expect(d.commentary.length).toBeGreaterThan(0);
    expect(d.chapter.number).toBe(1);
    expect(d.citation).toContain("/t/kiranatantra/1.20ab");
    expect((segmentDocFor("kiranatantra", "1.18") as unknown as { variants: unknown[] }).variants.length).toBeGreaterThan(0);
    for (const k of ["1.0a", "1.0b", "3.0", "6.0", "2.col", "front/about", "back/glossary"]) expect(segmentDocFor("kiranatantra", k), k).not.toBeNull();
    expect(segmentDocFor("kiranatantra", "6.27")).toBeNull();
    expect(segmentMarkdownFor("kiranatantra", "1.2")).toContain("## Cite");
  });
  it("serves the Parātriṃśikāvivaraṇa: the maṅgala verses, the Parātriṃśikā and the numbered sections, with ṭippaṇī and apparatus", () => {
    const d = segmentDocFor("paratrisikavivarana", "m.3") as unknown as { sanskrit: { iast: string[] }; tippani: string[]; apparatus: { id: string }[]; citation: string };
    expect(d.sanskrit.iast.join(" ")).toMatch(/\|\| 3 \|\|/);
    expect(d.apparatus.map((a) => a.id)).toContain("ptv-1-03");
    expect(d.citation).toContain("/t/paratrisikavivarana/m.3");
    expect(segmentDocFor("paratrisikavivarana", "s.86")).not.toBeNull();
    expect(segmentDocFor("paratrisikavivarana", "s.87")).toBeNull();
    for (const k of ["front/about", "back/apparatus"]) expect(segmentDocFor("paratrisikavivarana", k), k).not.toBeNull();
    expect(segmentMarkdownFor("paratrisikavivarana", "s.1")).toContain("## Cite");
  });
  it("serves the Yogasūtra: each sūtra with its Bhāṣya and Ṭīkā, and the numbered notes", () => {
    const d = segmentDocFor("yogasutra", "1.2") as unknown as { sanskrit: { iast: string }; commentary: { blocks: unknown[] }; notes: { id: string }[]; citation: string };
    expect(d.sanskrit.iast).toMatch(/^yogaś cittavṛttinirodhaḥ/);
    expect(d.commentary.blocks.length).toBeGreaterThan(3);
    expect(d.notes[0].id).toBe("V9");
    expect(d.citation).toContain("/t/yogasutra/1.2");
    expect(segmentDocFor("yogasutra", "4.34")).not.toBeNull();
    expect(segmentDocFor("yogasutra", "4.35")).toBeNull();
    for (const k of ["front/about", "front/mangala", "back/notes"]) expect(segmentDocFor("yogasutra", k), k).not.toBeNull();
    expect(segmentMarkdownFor("yogasutra", "1.2")).toContain("## Cite");
  });
  it("serves the Gauḍapādīya Kārikā: the Upaniṣad and the kārikās in the printed order, with an apparatus of construals", () => {
    const d = segmentDocFor("gaudapadakarika", "1.6") as unknown as { sanskrit: { iast: string }; translation: string; apparatus: { id: string; kind: string }[]; citation: string };
    expect(d.sanskrit.iast).toMatch(/\|\| 6 \|\|$/);
    expect(d.apparatus.map((a) => a.id)).toEqual(["GK-A002"]);
    expect(d.citation).toContain("/t/gaudapadakarika/1.6");
    expect(segmentDocFor("gaudapadakarika", "mu.12")).not.toBeNull();
    expect(segmentDocFor("gaudapadakarika", "mu.13")).toBeNull();
    expect(segmentDocFor("gaudapadakarika", "4.100")).not.toBeNull();
    expect(segmentDocFor("gaudapadakarika", "4.101")).toBeNull();
    for (const k of ["front/about", "back/instalments", "back/questions", "back/decisions"]) expect(segmentDocFor("gaudapadakarika", k), k).not.toBeNull();
    expect(segmentMarkdownFor("gaudapadakarika", "1.6")).toContain("## Apparatus");
    expect(segmentMarkdownFor("gaudapadakarika", "mu.1")).toContain("## Cite");
  });
  it("serves the Mahārthamañjarī, translated, with the Prakrit and the Parimala", () => {
    const d = segmentDocFor("maharthamanjari", "1") as { prakrit: { iast: string } | null; sanskrit: { iast: string }; translation: string; parimala: { label: string }[]; citation: string };
    expect(d.prakrit!.iast).toMatch(/^ṇāmi/);
    expect(d.sanskrit.iast).toMatch(/^natvā/);
    expect(d.translation).toMatch(/Maheśvarānanda/);
    expect(d.parimala.length).toBeGreaterThan(1);
    expect(d.citation).toMatch(/^The Visarga editors, trans\., Mahārthamañjarī with the Parimala, v0\.1, verse 1\./);
    expect((segmentDocFor("maharthamanjari", "47") as { prakrit: unknown }).prakrit).toBeNull();
    expect(segmentDocFor("maharthamanjari", "72")).toBeNull();
    expect(segmentDocFor("maharthamanjari", "closing")).not.toBeNull();
    expect(segmentDocFor("maharthamanjari", "front/about")).not.toBeNull();
    expect(segmentMarkdownFor("maharthamanjari", "1")).toContain("## Parimala");
  });
  it("serves the Spandakārikā with the Nirṇaya, translated, with its commentary", () => {
    const d = segmentDocFor("spandanirnaya", "1.1") as { sanskrit: { iast: string }; translation: string[]; commentary: { paragraphs: { translation: string[] }[] }; citation: string };
    expect(d.sanskrit.iast).toMatch(/^yasyonmeṣa/);
    expect(d.translation.join(" ")).toMatch(/We praise/);
    expect(d.commentary.paragraphs.length).toBeGreaterThan(5);
    expect(d.citation).toMatch(/^The Visarga editors, trans\./);
    expect(segmentDocFor("spandanirnaya", "3.19")).not.toBeNull();
    expect(segmentDocFor("spandanirnaya", "3.20")).toBeNull();
    expect(segmentDocFor("spandanirnaya", "back/epilogue")).not.toBeNull();
    expect(segmentDocFor("spandanirnaya", "front/about")).not.toBeNull();
    expect(segmentMarkdownFor("spandanirnaya", "1.7")).toContain("## Cite");
  });
  it("serves the Spandasaṃdoha, translated, with its notes", () => {
    const d = segmentDocFor("spandasamdoha", "6") as { translation: string[]; notes: unknown[]; sanskrit: { devanagari: string }; citation: string };
    expect(d.translation.length).toBeGreaterThan(0);
    expect(d.sanskrit.devanagari).toMatch(/[\u0900-\u097F]/);
    expect(d.citation).toMatch(/^The Visarga editors, trans\./);
    expect(segmentDocFor("spandasamdoha", "43")).toBeNull();
    expect(segmentDocFor("spandasamdoha", "back/closing")).not.toBeNull();
    expect(segmentMarkdownFor("spandasamdoha", "6")).toContain("## Cite");
  });
  it("serves the Vātūlanātha-sūtras with their apparatus", () => {
    const d = segmentDocFor("vatulanatha-sutras", "3") as { translation: string; sanskrit: { devanagari: string }; apparatus: { id: string; readings: { sigla: string[] }[] }[]; citation: string };
    expect(d.sanskrit.devanagari).toMatch(/[\u0900-\u097F]/);
    expect(d.apparatus.map((a) => a.id)).toEqual(["vns.3-a1"]);
    expect(d.apparatus[0].readings.some((r) => r.sigla.includes("K"))).toBe(true);
    expect(d.citation).toMatch(/^The Visarga editors, trans\., Vātūlanātha-sūtras, v0\.1, sūtra 3\./);
    expect((segmentDocFor("vatulanatha-sutras", "13") as { apparatus: unknown[] }).apparatus).toHaveLength(3);
    expect(segmentDocFor("vatulanatha-sutras", "14")).toBeNull();
    expect(segmentDocFor("vatulanatha-sutras", "back/colophon")).not.toBeNull();
    expect(segmentMarkdownFor("vatulanatha-sutras", "3")).toContain("## Apparatus");
    expect(JSON.stringify(segmentDocFor("vatulanatha-sutras", "front/about"))).not.toMatch(/\bTarka\b|\bJacob\b|\bKyle\b|Embodied Philosophy/);
  });
  it("serves the three Siddhitrayī texts separately, each from part 1", () => {
    for (const [slug, last] of [["ajadapramatrsiddhi", 27], ["isvarasiddhi", 31], ["sambandhasiddhi", 14]] as const) {
      const d = segmentDocFor(slug, "1") as { verses: unknown[]; passages: unknown[]; citation: string };
      expect(d.verses.length + d.passages.length).toBeGreaterThan(0);
      expect(d.citation).toMatch(/^The Visarga editors, trans\., /);
      expect(segmentDocFor(slug, String(last))).not.toBeNull();
      expect(segmentDocFor(slug, String(last + 1))).toBeNull();
      expect(segmentDocFor(slug, "back/closing")).not.toBeNull();
    }
    expect((segmentDocFor("ajadapramatrsiddhi", "10") as { commentary: { by: string } }).commentary.by).toBe("Harabhaṭṭa’s vṛtti");
    expect(segmentMarkdownFor("isvarasiddhi", "2")).toContain("## Cite");
  });
  it("serves the Nyāyabindu with its Ṭīkā and variant readings", () => {
    const d = segmentDocFor("nyayabindu", "1.1") as { translation: string[]; sanskrit: { devanagari: string[] }; commentary: { passages: unknown[] }; citation: string };
    expect(d.sanskrit.devanagari[0]).toMatch(/सम्यग्ज्ञानपूर्विका/);
    expect(d.commentary.passages.length).toBeGreaterThan(5);
    expect(d.citation).toMatch(/^The Visarga editors, trans\., Nyāyabindu with Dharmottara’s Ṭīkā, v0\.1, sūtra 1\.1\./);
    const v = segmentDocFor("nyayabindu", "1.4") as { variantReadings: { sigla: string[] }[] };
    expect(v.variantReadings.length).toBeGreaterThan(0);
    expect(segmentDocFor("nyayabindu", "3.163")).not.toBeNull();
    expect(segmentDocFor("nyayabindu", "3.164")).toBeNull();
    expect(segmentDocFor("nyayabindu", "back/closing")).not.toBeNull();
    expect(segmentMarkdownFor("nyayabindu", "2.1")).toContain("## Cite");
  });
  it("serves chapters 1 and 2 of the Nāṭyaśāstra with the Abhinavabhāratī", () => {
    const d = segmentDocFor("abhinavabharati", "1.3") as { bharata: { devanagari: string[] }[]; commentary: { paragraphs: unknown[] }; citation: string; navigation: { previous: string } };
    expect(d.bharata.length).toBeGreaterThan(0);
    expect(d.commentary.paragraphs.length).toBeGreaterThan(0);
    expect(d.citation).toMatch(/^The Visarga editors, trans\., Nāṭyaśāstra with the Abhinavabhāratī, v0\.1, chapter 1/);
    expect(segmentDocFor("abhinavabharati", "2.17")).not.toBeNull();
    expect(segmentDocFor("abhinavabharati", "2.18")).toBeNull();
    expect(segmentDocFor("abhinavabharati", "front/note")).not.toBeNull();
    expect(segmentMarkdownFor("abhinavabharati", "2.1")).toContain("## Cite");
  });
  it("serves the Nyāyasūtra with Vātsyāyana's Bhāṣya", () => {
    const d = segmentDocFor("nyayasutra", "1.1.1") as { translation: string[]; commentary: { before: unknown[]; passages: unknown[] }; citation: string };
    expect(d.translation[0]).toMatch(/knowing the reality/);
    expect(d.commentary.before.length).toBeGreaterThan(0);
    expect(d.citation).toMatch(/^The Visarga editors, trans\., Nyāyasūtra with Vātsyāyana’s Bhāṣya, v0\.1, sūtra 1\.1\.1\./);
    expect(segmentDocFor("nyayasutra", "5.2.24")).not.toBeNull();
    expect(segmentDocFor("nyayasutra", "5.2.25")).toBeNull();
    expect(segmentDocFor("nyayasutra", "front/instalments")).not.toBeNull();
    expect(segmentMarkdownFor("nyayasutra", "2.1.1")).toContain("## Cite");
  });
  it("serves the Rasa-sūtra sections, with citation and no names", () => {
    const d = segmentDocFor("abhinavabharati", "1") as { translation: string[]; citation: string; sanskrit: { iast: string[] } };
    expect(d.translation.length).toBeGreaterThan(0);
    expect(d.citation).toMatch(/^The Visarga editors, trans\./);
    expect(segmentDocFor("abhinavabharati", "introduction")).not.toBeNull();
    expect(segmentDocFor("abhinavabharati", "61")).toBeNull();
    expect(rasaMarkdown("60")).toContain("## Translation");
    expect(JSON.stringify(rasaDoc("1"))).not.toMatch(/\bTarka\b|\bJacob\b|\bKyle\b|Embodied Philosophy/);
  });
  it("lists the live text's segments: front matter, twenty sūtras and back matter", () => {
    const d = textDoc("pratyabhijnahrdaya") as { segments: { key: string }[] };
    expect(d.segments.map((s) => s.key)).toEqual(["front/about", "front/opening", ...Array.from({ length: 20 }, (_, i) => String(i + 1)), "back/closing", "back/afterword", "back/revisions", "back/glossary"]);
    expect((textDoc("tarkasamgraha") as { segments: unknown[] }).segments).toEqual([]);
  });
  it("gives a sūtra with Sanskrit, translation, commentary, variants, citation and licences", () => {
    const d = sutraDoc(1)!;
    expect(d.sanskrit.devanagari).toBe("चितिः स्वतन्त्रा विश्वसिद्धिहेतुः ॥ १ ॥");
    expect(d.sanskrit.devanagariStatus).toBe("unproofed");
    expect(d.translation).toBe("Awareness, sovereign, is the cause of the manifestation of the universe.");
    expect(d.commentary.paragraphs.length).toBeGreaterThan(5);
    expect(d.variantReadings.length).toBeGreaterThan(5);
    expect(d.citation).toMatch(/^The Visarga editors, trans\., The Heart of Recognition, v0\.1, sūtra 1\./);
    expect(d.licences.sanskrit.name).toBe("CC BY-NC 4.0");
    expect(d.licences.translation.name).toBe("CC BY-SA 4.0");
    expect(segmentDocFor("pratyabhijnahrdaya", "opening")).not.toBeNull();
    expect(segmentDocFor("pratyabhijnahrdaya", "front/opening")).not.toBeNull();
    expect(segmentDoc("21")).toBeNull();
  });
  it("never includes members-only material", () => {
    for (let n = 1; n <= 20; n++) {
      const json = JSON.stringify(sutraDoc(n));
      const reading = plain(sutra(n)!.reading[0]);
      expect(json, `sūtra ${n}`).not.toContain(reading.slice(0, 60));
    }
    expect(JSON.stringify(sutraDoc(1))).not.toContain("citiḥ ← √cit");
  });
  it("never names the people behind the site", () => {
    const everything = JSON.stringify([listTexts(), textDoc("pratyabhijnahrdaya"), sutraDoc(1), segmentDoc("opening")]) + llmsTxt();
    expect(everything).not.toMatch(/\bTarka\b|\bJacob\b|\bKyle\b|Embodied Philosophy/);
  });
  it("renders Markdown and searches the open text", () => {
    expect(sutraMarkdown(2)).toMatch(/^# The Heart of Recognition · Sūtra 2/);
    expect(sutraMarkdown(21)).toBeNull();
    const hits = search("sovereign");
    expect(hits.length).toBeGreaterThan(0);
    expect(hits[0].segment).toBe("ph.1");
    expect(search("x")).toEqual([]);
  });
  it("describes the API for agents", () => {
    const t = llmsTxt();
    expect(t).toMatch(/^# Visarga/);
    expect(t).toMatch(/\/api\/v1\/texts\/pratyabhijnahrdaya\/segments\/1/);
    expect(t).toMatch(/CC BY-NC 4\.0/);
  });
  it("serves the Vākyapadīya, Kāṇḍa I", () => {
    const d = segmentDocFor("vakyapadiya", "1.1") as unknown as { sanskrit: { iast: string[] }; translation: string; citation: string };
    expect(d.sanskrit.iast).toHaveLength(2);
    expect(d.translation).toMatch(/^The brahman that is without beginning/);
    expect(d.citation).toContain("kārikā 1.1");
    expect(segmentDocFor("vakyapadiya", "1.156")).not.toBeNull();
    expect(segmentDocFor("vakyapadiya", "1.157")).toBeNull();
    expect(segmentDocFor("vakyapadiya", "2.487")).not.toBeNull();
    expect(segmentDocFor("vakyapadiya", "2.488")).toBeNull();
    expect(segmentDocFor("vakyapadiya", "back/colophon-ii")).not.toBeNull();
    expect(segmentDocFor("vakyapadiya", "3.1.1")).not.toBeNull();
    expect(segmentDocFor("vakyapadiya", "3.14.627")).not.toBeNull();
    expect(segmentDocFor("vakyapadiya", "3.14.628")).toBeNull();
    expect(segmentDocFor("vakyapadiya", "3.15.1")).toBeNull();
    expect(segmentDocFor("vakyapadiya", "back/colophon-iii")).not.toBeNull();
    expect(segmentMarkdownFor("vakyapadiya", "3.1.1")).toContain("## Cite");
    expect(segmentDocFor("vakyapadiya", "back/colophon")).not.toBeNull();
    expect(segmentMarkdownFor("vakyapadiya", "1.44")).toContain("## Cite");
  });
});

describe("Mālinīvijayavārttika, Kāṇḍa I", () => {
  it("serves verses, matter pages and an apparatus", () => {
    const d = segmentDocFor("malinivijayavarttika", "1.3") as unknown as { sanskrit: { iast: string }; translation: string; apparatus: { id: string; kind: string }[]; citation: string };
    expect(d.sanskrit.iast).toMatch(/^sābhimarśa/);
    expect(d.apparatus.map((a) => a.id)).toEqual(["mvv.1.3-a1"]);
    expect(d.citation).toContain("verse 1.3");
    expect(segmentDocFor("malinivijayavarttika", "1.1135")).not.toBeNull();
    expect(segmentDocFor("malinivijayavarttika", "1.1136")).toBeNull();
    // the printed text has no verses 1.594–1.596
    expect(segmentDocFor("malinivijayavarttika", "1.594")).toBeNull();
    for (const k of ["front/about", "back/colophon", "back/colophon-ii", "back/corrections", "back/questions", "back/glossary", "back/index", "2.1", "2.335"]) expect(segmentDocFor("malinivijayavarttika", k), k).not.toBeNull();
    expect(segmentDocFor("malinivijayavarttika", "2.336")).toBeNull();
    expect(segmentMarkdownFor("malinivijayavarttika", "2.60")).toContain("## Apparatus");
    expect(segmentMarkdownFor("malinivijayavarttika", "1.3")).toContain("## Apparatus");
    expect(segmentMarkdownFor("malinivijayavarttika", "1.593")).toContain("## Cite");
  });
});
