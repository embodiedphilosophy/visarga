import { verseLines } from "../../lib/verse";
import type { ReactNode } from "react";
import Link from "next/link";
import {
  HEART, closingVerses, editionNotesOf, glossary, movements, opening, renderingLine, sanskritSource, sutra, sutras, toDevanagari, variantsOf, wordByWord,
} from "../../lib/heart";
import { RASA, RASA_SOURCE, RASA_TITLE, rasaFront, rasaParts, rasaSection, rasaSections, rasaUnverified } from "../../lib/rasa";
import { abChapter, abChapters, abHeading, abIsKey, abSection, abSections, AB_CHAPTER_TITLES } from "../../lib/abhinava";
import type { AbItem } from "../../import/abhinava";
import { MM, MM_LICENCE, MM_TITLE, mmAbout, mmClosing, mmConcordance, mmOpening, mmParimala, mmRootIntro, mmUnitLabel, mmVerse, mmVerses } from "../../lib/mahartha";
import type { MmUnit } from "../../import/mahartha";
import {
  SECTION_NAMES, SN, SN_LICENCE, SN_TITLE, snColophon, snEnd, snEpilogue, snIntro, snKarika, snKarikas, snMangala, text as st, verseLines as svl,
} from "../../lib/spanda";
import { FRONT_BACK, pageKeys } from "../../lib/keys";
import { sanskritOf, second, secondSutra } from "../../lib/heart2";
import { SIDDHI_LICENCE, isSiddhi, siddhiAbout, siddhiHeading, siddhiItem, siddhiItems, siddhiText, siddhiTitle } from "../../lib/siddhi";
import type { SMatter, SPassage } from "../../import/siddhi";
import type { SiddhiSlug } from "../../import/siddhi";
import { NB, NB_CHAPTERS, NB_LICENCE, NB_SIGLA, NB_TITLE, chapterOf, nbAbout, nbClosing, nbOpening, nbSutra, nbSutras, parseVariants, passageTitle } from "../../lib/nyayabindu";
import type { NbPassage, NbUnit } from "../../import/nyayabindu";
import { NS, NS_ADHYAYA, NS_LICENCE, NS_SIGLA, NS_TITLE, adhyayaOf, nsAbout, nsAllPassages, nsDivisions, nsInstalments, nsPlan, nsRemarks, nsSutra, nsSutras, passageTitle as nsPassageTitle } from "../../lib/nyayasutra";
import type { NsGroup, NsPassage } from "../../import/nyayasutra";
import type { VrttiItem } from "../../import/heart2";
import { SD, SD_LICENCE, SD_PAGES, SD_TITLE, sdAbout, sdClosing, sdOpeningUnits, sdPara, sdParas, sdRoot, sdSections } from "../../lib/samdoha";
import type { NoteItem, SdUnit } from "../../import/samdoha";
import { VN, VN_LICENCE, VN_TITLE, vnAbout, vnConclusion, vnCorrections, vnGroupOf, vnGroups, vnOpening, vnSiglaLine, vnSutra, vnSutras } from "../../lib/vatulanatha";
import type { VnUnit } from "../../import/vatulanatha";
import { VK, VK_LICENCE, VK_PARTS, VK_ROMAN, VK_TITLE, vkAboutOf, vkColophon, vkCount, vkGroupOf, vkGroups, vkMatterKanda, vkVerseByKey, vkVersesOf } from "../../lib/vakyapadiya";
import type { VkItem, VkRest } from "../../import/vakyapadiya";
import { ApparatusEntries } from "./ApparatusEntries";
import { GkEntries } from "./GkEntries";
import { KT, KT_LICENCE, KT_TITLE, ktChapterOf, ktChapters, ktFront, ktGlossary, ktLabel, ktSplit, ktUnit, ktUnits, ktVariantEntries } from "../../lib/kiranatantra";
import type { KtItem, KtMatter } from "../../import/kiranatantra";
import { PT, PT_LICENCE, PT_TITLE, ptAbout, ptSigla, ptEntries, ptInstalmentOf, ptInstalments, ptSubtitle, ptUnit, ptUnits } from "../../lib/paratrimsikavivarana";
import { YS, YS_LICENCE, YS_PADAS, YS_SUTRAS, YS_TITLE, ysMangala, ysNote, ysNoteLine, ysNotes, ysNotesIntro, ysMissingNotes, ysOrientation, ysSectionOf, ysSections, ysUnit, ysUnitRemarks, ysUnits } from "../../lib/yogasutra";
import type { YsBlock } from "../../import/yogasutra";
import { GK, GK_KARIKAS, GK_LICENCE, GK_MU, GK_PRAKARANAS, GK_TITLE, gkAbout, gkDecisions, gkInstalments, gkIsMu, gkLabel, gkUnit, gkUnits } from "../../lib/gaudapadiya";
import { MVV, MVV_LAST, MVV_LICENCE, MVV_TITLE, mvvColophon, mvvCorrections, mvvDivisionParts, mvvGlossary, mvvHub, mvvIndex, mvvQuestions, mvvSections, mvvSiglaLine, mvvVerse } from "../../lib/malinivijayavarttika";
import { nnAbout, nnClosing, nnLeadText, nnOpening, nnVerses } from "../../lib/nirnaya";
import type { NnExtra, NnQuote, NnSection, NnUnit } from "../../import/nirnaya";
import { publicDescription, publicLoci, publicNotes } from "../../lib/public-text";
import { bibtex, citation, pathOf } from "../../lib/cite";
import { SITE } from "../../lib/site";
import { Blocks, Rich } from "../RichText";
import { isVerse, plain, runs, type Para } from "../../import/manuscript";
import type { Block } from "../../import/sanskrit";
import type { Apparatus, MarginNote, MatterModel, Meta, PageModel, SegmentModel, Toc, TocGroup, TocItem } from "./types";

const ORD = ["", "First", "Second", "Third", "Fourth", "Fifth", "Sixth", "Seventh"];
/** A long single block of Sanskrit is shown in display paragraphs, broken only after a danda (the text is not changed). */
function displayParas(blocks: string[], target = 900): string[] {
  const out: string[] = [];
  for (const b of blocks) {
    if (b.length <= target * 1.6) { out.push(b); continue; }
    let cur = "";
    for (const piece of b.split(/(?<=\s\|\s?)/)) {
      cur += piece;
      if (cur.length >= target) { out.push(cur.trim()); cur = ""; }
    }
    if (cur.trim()) out.push(cur.trim());
  }
  return out;
}
const firstWords = (s: string, n = 4) => s.split(/\s+/).slice(0, n).join(" ");

/* ── Shared pieces ──────────────────────────────────────────────────── */

const tocItems = (slug: string, part: "front" | "back", labels: Record<string, string>): TocItem[] =>
  (FRONT_BACK[slug]?.[part] ?? []).map((k) => ({ key: `${part}/${k}`, label: labels[k] ?? k }));

function buildMeta(slug: string): Meta {
  const keys = pageKeys(slug);
  const base = { slug, keys, version: SITE.version };
  if (slug === HEART) {
    const ss = sutras();
    const groups: TocGroup[] = movements().map((m) => ({
      id: `m${m.n}`, label: `${ORD[m.n]} movement`, range: `${m.sutras[0]}–${m.sutras[1]}`,
      items: ss.filter((s) => s.movement === m.n).map((s) => ({ key: String(s.n), label: renderingLine(s), n: String(s.n) })),
    }));
    const toc: Toc = { front: tocItems(slug, "front", { about: "About this edition", opening: "Mangala and author’s preface" }), groups, back: tocItems(slug, "back", { closing: "Closing verses and colophon", afterword: "Editor’s afterword", revisions: "Revisions in this edition", glossary: "Glossary" }) };
    const src = sanskritSource();
    return {
      ...base, title: "The Heart of Recognition", unit: "Sūtra", hasTranslation: true, toc,
      sourceLines: <>Sanskrit: Muktabodha e-text M00350, from the Kashmir Series of Texts and Studies vol. 3, ed. J. C. Chatterji (1911). <a href={src.licenceUrl}>{src.licence}</a>, not cleared for commercial use.</>,
      licenceLines: <>Translation, commentary and notes in English: the Visarga editors, CC BY-SA 4.0.</>,
      position: (k) => (/^\d+$/.test(k) ? `Sūtra ${k} of 20` : keyLabel(toc, k)),
    };
  }
  if (slug === RASA) {
    const groups: TocGroup[] = rasaParts().map((p) => ({
      id: `p${p.n}`, label: `Part ${p.n}`, range: `${p.sections[0]}–${p.sections[1]}`,
      items: rasaSections().filter((s) => s.part === p.n).map((s) => ({ key: String(s.n), label: s.title, n: String(s.n) })),
    }));
    const chapterGroups: TocGroup[] = abChapters().map((c) => ({
      id: `c${c.n}`, label: `Chapter ${c.n}`, range: AB_CHAPTER_TITLES[c.n]?.title ?? "",
      items: c.sections.map((s) => ({ key: s.key, label: abHeading(s).title, n: abHeading(s).reference })),
    }));
    const toc: Toc = { front: tocItems(slug, "front", { note: "A note on the translation", introduction: "Introduction to the rasa-sūtra section (chapter 6)" }), groups: [...chapterGroups, ...groups.map((g) => ({ ...g, label: `Earlier translation of the rasa-sūtra · ${g.label}` }))], back: [] };
    return {
      ...base, title: RASA_TITLE, unit: "Section", hasTranslation: true, toc,
      sourceLines: <>Sanskrit: as printed in the {RASA_SOURCE}. Rights in that edition have not yet been confirmed.</>,
      licenceLines: <>Translation, notes and introduction: the Visarga editors, CC BY-SA 4.0.</>,
      position: (k) => (/^\d+$/.test(k) ? `Earlier translation of the rasa-sūtra, section ${k} of 60` : abIsKey(k) ? `Chapter ${k.split(".")[0]}, part ${k.split(".")[1]} of ${abChapter(Number(k.split(".")[0]))?.sections.length}` : keyLabel(toc, k)),
    };
  }
  if (slug === MM) {
    const l = MM_LICENCE();
    const toc: Toc = {
      front: tocItems(slug, "front", { about: "About this translation", opening: "The Parimala begins" }),
      groups: [{ id: "all", label: "", items: mmVerses().map((v) => ({ key: String(v.n), label: firstWords(v.sanskrit.iast, 4), n: String(v.n) })) }],
      back: tocItems(slug, "back", { closing: "The coming-down of the tantra, and colophon" }),
    };
    return {
      ...base, title: MM_TITLE, unit: "Verse", hasTranslation: true, toc,
      sourceLines: <>Sanskrit: {l.source}. <a href={l.licenceUrl}>{l.licence}</a>, not cleared for commercial use.</>,
      licenceLines: <>Translation, commentary and notes: the Visarga editors, CC BY-SA 4.0.</>,
      position: (k) => (/^\d+$/.test(k) ? `Verse ${k} of 71` : keyLabel(toc, k)),
    };
  }
  if (slug === NB) {
    const l = NB_LICENCE();
    const groups: TocGroup[] = NB_CHAPTERS.map((c) => ({
      id: `c${c.n}`, label: `Chapter ${["", "I", "II", "III"][c.n]} · ${c.title}`, range: undefined,
      items: nbSutras().filter((u) => chapterOf(u.key!) === c.n).map((u) => ({ key: u.key!, label: firstWords(u.verses[0]?.iast.join(" ").replace(/ \|\|\s*$/, "") ?? "", 3), n: u.key! })),
    }));
    const toc: Toc = { front: tocItems(slug, "front", { about: "About this translation", opening: "Dharmottara’s opening verse" }), groups, back: tocItems(slug, "back", { closing: "Closing verses" }) };
    return {
      ...base, title: NB_TITLE, unit: "Sūtra", hasTranslation: true, toc,
      sourceLines: <>Sanskrit: {l.source}; the edition’s terms are not yet confirmed.</>,
      licenceLines: <>Translation, commentary and notes: the Visarga editors, CC BY-SA 4.0.</>,
      position: (k) => (/^\d+\.\d+$/.test(k) ? `Sūtra ${k} of 233` : keyLabel(toc, k)),
    };
  }
  if (slug === NS) {
    const l = NS_LICENCE();
    const groups: TocGroup[] = nsDivisions().map((d) => ({
      id: d.id, label: `Adhyāya ${NS_ADHYAYA[d.adhyaya]} · Āhnika ${d.ahnika}`, range: undefined,
      items: d.keys.map((k) => ({ key: k, label: firstWords(nsSutra(k)!.verse.iast.join(" ").replace(/ \|\|[\d.]*\|\|\s*$/, ""), 3), n: k })),
    }));
    const toc: Toc = { front: tocItems(slug, "front", { about: "About this translation", instalments: "The thirty instalments" }), groups, back: [] };
    return {
      ...base, title: NS_TITLE, unit: "Sūtra", hasTranslation: true, toc,
      sourceLines: <>Sanskrit: {l.source}; the edition’s terms are not yet confirmed.</>,
      licenceLines: <>Translation, commentary and notes: the Visarga editors, CC BY-SA 4.0.</>,
      position: (k) => (/^\d\.\d\.\d+$/.test(k) ? `Sūtra ${k} of ${nsSutras().length}` : keyLabel(toc, k)),
    };
  }
  if (isSiddhi(slug)) {
    const l = SIDDHI_LICENCE();
    const items = siddhiItems(slug);
    const toc: Toc = {
      front: tocItems(slug, "front", { about: "About this translation", opening: "Title" }),
      groups: [{ id: "all", label: "", items: items.map((i) => ({ key: String(i.key), label: siddhiHeading(i), n: String(i.key) })) }],
      back: tocItems(slug, "back", { closing: slug === "sambandhasiddhi" ? "Colophon and editor’s verse" : "Colophon" }),
    };
    return {
      ...base, title: siddhiTitle(slug), unit: "Part", hasTranslation: true, toc,
      sourceLines: <>Sanskrit: {l.source}. <a href={l.licenceUrl}>{l.licence}</a>, not cleared for commercial use.</>,
      licenceLines: <>Translation and notes: the Visarga editors, CC BY-SA 4.0.</>,
      position: (k) => (/^\d+$/.test(k) ? `Part ${k} of ${items.length}` : keyLabel(toc, k)),
    };
  }
  if (slug === SD) {
    const l = SD_LICENCE();
    const groups: TocGroup[] = sdSections().map((sec) => {
      const ns = sec.units.filter((u) => u.kind === "para").map((u) => u.n!);
      return {
        id: `s${sec.n}`, label: `§${sec.n} ${sec.title}`, range: ns.length ? (ns.length > 1 ? `¶${ns[0]}–${ns[ns.length - 1]}` : `¶${ns[0]}`) : undefined,
        items: sec.units.filter((u) => u.kind === "para").map((u) => ({ key: String(u.n), label: u.title ?? `Paragraph ${u.n}`, n: `¶${u.n}` })),
      };
    });
    const toc: Toc = { front: tocItems(slug, "front", { about: "About this translation", root: "The root text", opening: "Opening verses" }), groups, back: tocItems(slug, "back", { closing: "Closing verses and colophon" }) };
    return {
      ...base, title: SD_TITLE, unit: "Paragraph", hasTranslation: true, toc,
      sourceLines: <>Sanskrit: {l.source}. <a href={l.licenceUrl}>{l.licence}</a>, not cleared for commercial use.</>,
      licenceLines: <>Translation and notes: the Visarga editors, CC BY-SA 4.0.</>,
      position: (k) => (/^\d+$/.test(k) ? `Paragraph ${k} of ${sdParas().length}` : keyLabel(toc, k)),
    };
  }
  if (slug === VN) {
    const l = VN_LICENCE();
    const groups: TocGroup[] = vnGroups().map((g) => ({
      id: `g${g.first}`, label: g.title, range: undefined,
      items: vnSutras().filter((x) => x.n >= g.first && x.n <= g.last).map((x) => ({ key: String(x.n), label: x.title.replace(/ \(.*\)$/, ""), n: String(x.n) })),
    }));
    const toc: Toc = { front: tocItems(slug, "front", { about: "About this edition", opening: "Opening verses and introduction" }), groups, back: tocItems(slug, "back", { colophon: "Conclusion and colophons" }) };
    return {
      ...base, title: VN_TITLE, unit: "Sūtra", hasTranslation: true, toc,
      sourceLines: <>Sanskrit: {l.source}. <a href={l.licenceUrl}>{l.licence}</a>, not cleared for commercial use.</>,
      licenceLines: <>Translation, commentary and notes: the Visarga editors, CC BY-SA 4.0.</>,
      position: (k) => (/^\d+$/.test(k) ? `Sūtra ${k} of 13` : keyLabel(toc, k)),
    };
  }
  if (slug === GK) {
    const l = GK_LICENCE();
    const groups: TocGroup[] = GK_PRAKARANAS.map((pr) => {
      const us = gkUnits().filter((u) => u.prakarana === pr.n);
      return {
        id: `p${pr.n}`, label: `${pr.name} · ${pr.english}`, range: pr.n === 1 ? `MU 1–12 · 1.1–1.29` : `${pr.n}.1–${pr.n}.${pr.kariks}`,
        items: us.map((u) => ({ key: u.key, label: firstWords(u.iast, 4), n: gkIsMu(u.key) ? `MU ${u.key.slice(3)}` : u.key })),
      };
    });
    const toc: Toc = { front: tocItems(slug, "front", { about: "About this translation" }), groups, back: tocItems(slug, "back", { instalments: "The instalments", questions: "Open questions", decisions: "Decisions for the whole text" }) };
    return {
      ...base, title: GK_TITLE, unit: "Kārikā", hasTranslation: true, toc,
      sourceLines: <>Sanskrit: {l.source}. Rights in this edition have not yet been confirmed.</>,
      licenceLines: <>Translation and notes: the Visarga editors, CC BY-SA 4.0. A working translation, open to correction by specialists. The Upaniṣad (12 sections) and all {GK_KARIKAS} kārikās.</>,
      position: (k) => (/^mu\.\d+$/.test(k) ? `Upaniṣad section ${k.slice(3)} of ${GK_MU}` : /^\d\.\d+$/.test(k) ? `Kārikā ${k} of ${GK_KARIKAS}` : keyLabel(toc, k)),
    };
  }
  if (slug === PT) {
    const l = PT_LICENCE();
    const groups: TocGroup[] = ptInstalments().map((x) => ({
      id: `i${x.id}`, label: `Instalment ${x.id} — ${x.title.replace(/\*/g, "")}`, range: `KSTS pp. ${x.pages}`,
      items: x.keys.map((k) => ({ key: k, label: firstWords(ptUnit(k)!.iast[0].replace(/ ?\|\|.*$/, ""), 4), n: ptUnit(k)!.label })),
    }));
    const toc: Toc = { front: tocItems(slug, "front", { about: "Edition note" }), groups, back: tocItems(slug, "back", { apparatus: "Apparatus" }) };
    return {
      ...base, title: PT_TITLE, unit: "Unit", hasTranslation: true, toc,
      sourceLines: <>Sanskrit: {l.source}. Rights have not yet been confirmed.</>,
      licenceLines: <>Translation and notes: the Visarga editors, CC BY-SA 4.0. A working translation; unfinished (the document reaches §{ptUnits().filter((u) => u.kind === "section").length} so far).</>,
      position: (k) => (ptUnit(k) ? `${ptUnit(k)!.label} of ${ptUnits().length} units` : keyLabel(toc, k)),
    };
  }
  if (slug === KT) {
    const l = KT_LICENCE();
    const groups: TocGroup[] = ktChapters().map((c) => ({
      id: `c${c.n}`, label: `Chapter ${c.n} — ${c.name} (${c.english.replace(/^The Chapter on /, "")})`, range: `${c.keys.length} units`,
      items: c.keys.map((k) => { const u = ktUnit(k)!; return { key: k, label: u.kind === "verses" && u.title ? firstWords(plain(u.title), 6) : ktLabel(k), n: u.kind === "verses" ? u.verses! : ktLabel(k) }; }),
    }));
    const toc: Toc = { front: tocItems(slug, "front", { about: "About this translation" }), groups, back: tocItems(slug, "back", { glossary: "Glossary of key terms" }) };
    return {
      ...base, title: KT_TITLE, unit: "KT", hasTranslation: true, toc,
      sourceLines: <>Sanskrit: {l.source}. Rights have not yet been confirmed.</>,
      licenceLines: <>Translation and notes: the Visarga editors, CC BY-SA 4.0. A working translation of chapters 1–6; the Sanskrit of the edition stops at the Vṛtti on 6.26ef.</>,
      position: (k) => (ktUnit(k) ? `${ktLabel(k)} · chapter ${ktUnit(k)!.chapter}, unit ${ktUnits().findIndex((u) => u.key === k) + 1} of ${ktUnits().length}` : keyLabel(toc, k)),
    };
  }
  if (slug === YS) {
    const l = YS_LICENCE();
    const groups: TocGroup[] = ysSections().map((sec) => ({
      id: sec.id, label: sec.title.replace(/^Yogasūtras? /, ""), range: sec.keys.length === 1 ? sec.keys[0] : `${sec.keys[0]}–${sec.keys[sec.keys.length - 1]}`,
      items: sec.keys.map((k) => ({ key: k, label: firstWords(ysUnit(k)!.sutra.iast.replace(/ \|\|[\d.]*\|\|\s*$/, ""), 4), n: k })),
    }));
    const toc: Toc = { front: tocItems(slug, "front", { about: "About this translation", mangala: "The opening benedictions" }), groups, back: tocItems(slug, "back", { notes: "Variant readings and edition notes" }) };
    return {
      ...base, title: YS_TITLE, unit: "Sūtra", hasTranslation: true, toc,
      sourceLines: <>Sanskrit: {l.source}. Its status has not yet been confirmed.</>,
      licenceLines: <>Translation and notes: the Visarga editors, CC BY-SA 4.0. A draft first translation awaiting philological revision. All {YS_SUTRAS} sūtras of the four pādas.</>,
      position: (k) => (/^\d\.\d+$/.test(k) ? `Sūtra ${k} of ${YS_SUTRAS}` : keyLabel(toc, k)),
    };
  }
  if (slug === MVV) {
    const l = MVV_LICENCE();
    const groups: TocGroup[] = mvvSections().map((sec, gi) => ({
      id: `s${gi + 1}`, label: sec.title.replace(/ \(\d\.[^)]*\)$/, ""), range: sec.title.match(/\((\d\.[^)]*)\)$/)?.[1],
      items: sec.verses.map((v) => ({ key: `${sec.kanda}.${v.n}`, label: firstWords(v.iast, 4), n: `${sec.kanda}.${v.n}` })),
    }));
    const toc: Toc = { front: tocItems(slug, "front", { about: "About this edition" }), groups, back: tocItems(slug, "back", { colophon: "Colophon of Kāṇḍa I", "colophon-ii": "Colophon of Kāṇḍa II", corrections: "Corrections to the e-text", questions: "Open questions", glossary: "Glossary of key terms", index: "Index of works and authors cited" }) };
    return {
      ...base, title: MVV_TITLE, unit: "Verse", hasTranslation: true, toc,
      sourceLines: <>Sanskrit: {l.source}. Rights in these sources have not yet been confirmed.</>,
      licenceLines: <>Translation and notes: the Visarga editors, CC BY-SA 4.0. A first-pass draft for editorial revision. Kāṇḍa I (1.1–1.1135) and Kāṇḍa II (2.1–2.335).</>,
      position: (k) => (/^[12]\.\d+$/.test(k) ? `Verse ${k} of ${MVV_LAST[Number(k[0]) as 1 | 2] === 335 ? "2.335" : "1.1135"}` : keyLabel(toc, k)),
    };
  }
  if (slug === VK) {
    const l = VK_LICENCE();
    const romans = VK_ROMAN;
    const groups: TocGroup[] = vkGroups().map((g) => ({
      id: vkGroupId(g), label: `Kāṇḍa ${romans[g.k]} · ${g.s ? `${g.s} ` : ""}${g.title}`, range: vkRange(g),
      items: vkVersesOf(g).map((v) => ({ key: v.key, label: firstWords(v.iast[0] ?? "", 4), n: v.key })),
    }));
    const toc: Toc = {
      front: tocItems(slug, "front", { about: "About Kāṇḍa I", "about-ii": "About Kāṇḍa II", "about-iii": "About Kāṇḍa III" }), groups,
      back: tocItems(slug, "back", { colophon: "Colophon of Kāṇḍa I", "colophon-ii": "Colophon of Kāṇḍa II", "colophon-iii": "Colophon of Kāṇḍa III" }),
    };
    return {
      ...base, title: VK_TITLE, unit: "Kārikā", hasTranslation: true, toc,
      sourceLines: <>Sanskrit: {l.source}. Rights in that edition have not yet been confirmed.</>,
      licenceLines: <>Translation and notes: the Visarga editors, CC BY-SA 4.0. All three kāṇḍas.</>,
      position: (k) => {
        const v = vkVerseByKey(k);
        if (!v) return keyLabel(toc, k);
        const g = vkGroupOf(v);
        return v.s ? `Kāṇḍa ${romans[v.k]}, samuddeśa ${v.s}, kārikā ${v.n} of ${g.last}` : `Kāṇḍa ${romans[v.k]}, kārikā ${v.n} of ${vkCount(v.k)}`;
      },
    };
  }
  const l = SN_LICENCE();
  const groups: TocGroup[] = [1, 2, 3].map((sec) => ({
    id: `s${sec}`, label: `${ORD[sec]} niḥṣyanda`, range: `${sec}.1–${sec}.${[0, 25, 7, 19][sec]}`,
    items: snKarikas().filter((k) => k.section === sec).map((k) => ({ key: `${sec}.${k.n}`, label: firstWords(svl(k.verse)[0] ?? "", 4), n: `${sec}.${k.n}` })),
  }));
  const toc: Toc = { front: tocItems(slug, "front", { about: "About this translation", opening: "Opening verses and introduction" }), groups, back: tocItems(slug, "back", { epilogue: "Closing verses and colophon" }) };
  return {
    ...base, title: SN_TITLE, unit: "Kārikā", hasTranslation: true, toc,
    sourceLines: <>Sanskrit: {l.source}, checked by the editors against the printed volume. <a href={l.url}>{l.name}</a>, not cleared for commercial use.</>,
    licenceLines: <>Translation and notes: the Visarga editors, CC BY-SA 4.0.</>,
    position: (k) => (/^\d/.test(k) ? `Kārikā ${k} of 51` : keyLabel(toc, k)),
  };
}

function keyLabel(toc: Toc, key: string): string {
  return [...toc.front, ...toc.back].find((i) => i.key === key)?.label ?? key;
}

const metas: Record<string, Meta> = {};
export const metaOf = (slug: string): Meta | null => {
  if (!FRONT_BACK[slug]) return null;
  return (metas[slug] ??= buildMeta(slug));
};

/** Previous and next page keys, with labels. */
export function neighbours(meta: Meta, key: string) {
  const i = meta.keys.indexOf(key);
  const label = (k: string | undefined) => (k ? { key: k, label: meta.position(k).replace(/ of \d+$/, "") } : null);
  return { prev: label(meta.keys[i - 1]), next: label(meta.keys[i + 1]), index: i };
}

const NO_APPARATUS: Apparatus = { variants: [], parallels: null, notes: [], sigla: null };
const mk = (meta: Meta, key: string, unitLabel: string) => ({
  citation: citation({ title: meta.title, version: meta.version, unit: unitLabel, key, translated: meta.hasTranslation, slug: meta.slug, path: pathOf(meta.slug, key) }),
  bibtex: bibtex({ title: meta.title, version: meta.version, unit: unitLabel, key, slug: meta.slug, path: pathOf(meta.slug, key) }),
  permalink: pathOf(meta.slug, key),
});

/** Devanāgarī generated from verse lines: each line ends in a danda, the last in a double danda. Unproofed. */
function devaLines(lines: string[], number?: string): string[] {
  return lines.map((l, i) => {
    const d = toDevanagari(l);
    return i < lines.length - 1 ? `${d} ।` : `${d} ॥${number ? ` ${number} ॥` : ""}`;
  });
}
const DIG = "०१२३४५६७८९";
const devNum = (n: number | string) => [...String(n)].map((c) => (/\d/.test(c) ? DIG[Number(c)] : c)).join("");

const matterCite = (meta: Meta, key: string, title: string) =>
  citation({ title: meta.title, version: meta.version, unit: title, key, translated: meta.hasTranslation, slug: meta.slug, path: pathOf(meta.slug, key) });

/* ── The Heart of Recognition (Second Edition) ─────────────────────── */

/** Kṣemarāja's vṛtti (or any passage list of the book) as the reader sees it: each Sanskrit passage folded above its English. */
function VrttiView({ items }: { items: VrttiItem[] }) {
  const out: React.ReactNode[] = [];
  let sa: VrttiItem[] = [];
  const flush = (k: number) => {
    if (!sa.length) return;
    out.push(
      <details key={`sa${k}`} className="pass-sa">
        <summary>Sanskrit</summary>
        {sa.map((x, j) => (x.kind === "sa" ? <p key={j} lang="sa-Latn">{x.text}</p> : x.kind === "verse" ? <p key={j} lang="sa-Latn">{x.lines.join("\n")}</p> : null))}
      </details>,
    );
    sa = [];
  };
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    if (it.kind === "sa" || it.kind === "verse") { sa.push(it); continue; }
    flush(i);
    if (it.kind === "heading") out.push(<h3 key={i} className="h3">{it.text}</h3>);
    else if (it.kind === "en") out.push(<p key={i} className="commentary-p"><Rich p={it.runs} /></p>);
    else if (it.kind === "verseEn") {
      const nx = items[i + 1];
      out.push(<blockquote key={i} className="vquote"><Rich p={it.runs} />{nx?.kind === "source" && <cite>{nx.text}</cite>}</blockquote>);
      if (nx?.kind === "source") i++;
    } else if (it.kind === "source") out.push(<p key={i} className="meta">{it.text}</p>);
    else if (it.kind === "plain") out.push(<aside key={i} className="plainer"><p className="eye">In plainer terms</p>{it.paras.map((p, j) => <p key={j}><Rich p={p} /></p>)}</aside>);
    else if (it.kind === "table") {
      out.push(
        <table key={i} className="wit-table">
          <thead><tr>{it.head.map((h, j) => <th key={j}>{h}</th>)}</tr></thead>
          <tbody>{it.rows.map((r, j) => <tr key={j}>{r.map((c, k) => <td key={k}>{c}</td>)}</tr>)}</tbody>
        </table>,
      );
    }
  }
  flush(items.length);
  return <>{out}</>;
}

const h2Para = (p: Para, i: number) => <p key={i} className="commentary-p"><Rich p={p} /></p>;

function heartPage(key: string, meta: Meta): PageModel | null {
  const book = second();
  if (key === "front/about") {
    return {
      kind: "matter", meta, key, eyebrow: "Kṣemarāja · Pratyabhijñāhṛdaya", title: "About this edition", citation: matterCite(meta, key, "About this edition"),
      body: (
        <>
          {book.about.map((a) => (
            <section key={a.heading}>
              <h2 className="h2">{a.heading}</h2>
              {a.paras.map(h2Para)}
            </section>
          ))}
        </>
      ),
    };
  }
  if (key === "front/opening") {
    const o = opening();
    return {
      kind: "matter", meta, key, eyebrow: "Pratyabhijñāhṛdaya · mangala", title: "Mangala and author’s preface", citation: matterCite(meta, key, "Mangala and author’s preface"),
      body: (
        <>
          <p className="sutra-deva sutra-deva--verse" lang="sa">{o.invocation.devanagari.map((l, i) => <span key={i} className="verse__line">{l}</span>)}</p>
          <p className="sutra-deva sutra-deva--verse" lang="sa">{o.verse2.devanagari.map((l, i) => <span key={i} className="verse__line">{l}</span>)}</p>
          <VrttiView items={book.preface.mangala} />
          {book.preface.mangalaRevision.length > 0 && <details className="more"><summary>Revision note</summary>{book.preface.mangalaRevision.map(h2Para)}</details>}
          <h2 className="h2">Author’s preface</h2>
          <VrttiView items={book.preface.preface.items} />
          {book.preface.preface.revision.length > 0 && <details className="more"><summary>Revision note</summary>{book.preface.preface.revision.map(h2Para)}</details>}
        </>
      ),
    };
  }
  if (key === "back/closing") {
    return {
      kind: "matter", meta, key, eyebrow: "After the text", title: "Closing verses and colophon", citation: matterCite(meta, key, "Closing verses and colophon"),
      body: (
        <>
          <h2 className="h2">Closing verses</h2>
          <VrttiView items={book.closing.items} />
          {book.closing.revision.length > 0 && <details className="more"><summary>Revision note</summary>{book.closing.revision.map(h2Para)}</details>}
          <h2 className="h2">Author’s colophon</h2>
          <VrttiView items={book.colophon.items} />
          {book.colophon.revision.length > 0 && <details className="more"><summary>Revision note</summary>{book.colophon.revision.map(h2Para)}</details>}
        </>
      ),
    };
  }
  if (key === "back/afterword") {
    return { kind: "matter", meta, key, eyebrow: "Editor", title: "Editor’s afterword", citation: matterCite(meta, key, "Editor’s afterword"), body: <>{book.afterword.map(h2Para)}</> };
  }
  if (key === "back/revisions") {
    return {
      kind: "matter", meta, key, eyebrow: "Editor", title: "Revisions in this edition", citation: matterCite(meta, key, "Revisions in this edition"),
      body: (
        <>
          {book.revisions.intro.map(h2Para)}
          {book.revisions.sections.map((sec) => (
            <section key={sec.heading}>
              <h2 className="h3">{sec.heading}</h2>
              <ul className="hr-list">{sec.items.map((p, i) => <li key={i}><Rich p={p} /></li>)}</ul>
            </section>
          ))}
        </>
      ),
    };
  }
  if (key === "back/glossary") {
    return {
      kind: "matter", meta, key, eyebrow: "Reference", title: "Glossary", citation: matterCite(meta, key, "Glossary"),
      body: (
        <dl className="glossary">
          {glossary().map((g, i) => (
            <div key={i} className="glossary__row"><dt lang="sa-Latn"><em>{g.term}</em></dt><dd><Rich p={g.definition} /></dd></div>
          ))}
        </dl>
      ),
    };
  }
  const n = Number(key);
  const s = Number.isInteger(n) ? sutra(n) : undefined;
  const two = Number.isInteger(n) ? secondSutra(n) : undefined;
  if (!s || !two) return null;
  const mv = movements()[s.movement - 1];
  const c = mk(meta, key, "sūtra");
  const loci = publicLoci(s.loci);
  return {
    kind: "segment", meta, key, referenceLabel: `Sūtra ${s.n}`, heading: two.title || undefined,
    referenceMore: [`${ORD[s.movement]} movement`, ...(s.pages ? [`KSTS 3, pp. ${s.pages[0]}–${s.pages[1]}`] : []), meta.version],
    division: { id: `m${s.movement}`, eyebrow: `${ORD[s.movement]} movement · sūtras ${mv.sutras[0]}–${mv.sutras[1]}`, title: mv.title, description: <Rich p={mv.description} /> },
    firstInDivision: s.n === mv.sutras[0],
    source: { devanagari: [s.devanagari], iast: [s.iast], unproofed: true, gloss: two.mula.gloss },
    translation: [<Rich key="r" p={s.rendering} />], notesByParagraph: {}, notes: [],
    lead: two.lead ? { title: "Kṣemarāja’s lead-in", pages: "", body: <><p lang="sa-Latn" className="sa-block">{two.lead.sa}</p><p><Rich p={two.lead.en} /></p></> } : undefined,
    commentary: {
      english: [<VrttiView key="v" items={two.vrtti} />],
      sanskrit: displayParas([...sanskritOf(two.vrtti)]),
      label: "Kṣemarāja’s commentary",
    },
    apparatus: {
      variants: s.variants.filter((v) => v.kind === "variant").map((v) => ({ lemma: v.lemma, reading: v.reading, sigla: v.sigla })),
      parallels: plain(loci).trim() ? <Rich p={loci} /> : null,
      notes: [],
      sigla: "k, kh, g, ṅ are the manuscripts collated in the Kashmir Series edition (1911).",
      terms: two.notes,
      revisions: two.revision,
    },
    study: { any: true, wordByWord: wordByWord(s.n), reading: null, unfolding: two.unfolding, contemplation: two.contemplation },
    ...c,
  } satisfies SegmentModel;
}


/* ── The Rasa-sūtra ─────────────────────────────────────────────────── */

function AbItemView({ x }: { x: AbItem }) {
  return (
    <section className="nb-pass">
      <h3 className="h3">{x.label}{x.pages ? ` · ${x.pages}` : ""}</h3>
      {x.en.map((e, i) => <p key={i} className="commentary-p"><Rich p={e} /></p>)}
      {x.notes.map((n, i) => <p key={`n${i}`} className="mm-note"><span className="eye">Note </span><Rich p={n} /></p>)}
    </section>
  );
}

function abPage(key: string, meta: Meta): PageModel | null {
  if (key === "front/note") {
    const c = abChapter(1)!;
    const nodes: React.ReactNode[] = [];
    let list: React.ReactNode[] = [];
    const flush = () => { if (list.length) nodes.push(<ul key={`u${nodes.length}`} className="plain-list">{list}</ul>); list = []; };
    c.about.forEach((a, i) => {
      if (a.kind === "li") list.push(<li key={i}><Rich p={a.runs} /></li>);
      else { flush(); nodes.push(<p key={i} className="commentary-p"><Rich p={a.runs} /></p>); }
    });
    flush();
    return { kind: "matter", meta, key, eyebrow: "Nāṭyaśāstra · Abhinavabhāratī", title: "A note on the translation", body: <>{nodes}<p className="meta">Chapters translated so far: {abChapters().map((c, i) => <span key={c.n}>{i ? "; " : ""}<Link href={`/t/${RASA}/${c.sections[0].key}`}>chapter {c.n}, {AB_CHAPTER_TITLES[c.n]?.title}</Link></span>)}.</p></>, citation: matterCite(meta, key, "A note on the translation") };
  }
  const sec = abSection(key);
  if (!sec) return null;
  const ch = abChapter(sec.chapter)!;
  const h = abHeading(sec);
  const c = mk(meta, key, "part");
  const notes: MarginNote[] = [];
  const byPara: Record<number, MarginNote[]> = {};
  const addNote = (para: number, n: Para) => {
    const note: MarginNote = { n: notes.length + 1, text: plain(n), items: [{ list: false, runs: n }], wide: plain(n).length > 380 };
    notes.push(note);
    (byPara[para] ??= []).push(note);
  };
  // a section with no verse of Bharata's (the rasa-sūtra debate) has Abhinava's own Sanskrit as its source
  const commentaryIsSource = !sec.versesOnly && sec.bharata.length === 0 && sec.items.length > 0;
  const source = sec.versesOnly || commentaryIsSource
    ? { devanagari: sec.items.flatMap((x) => x.devanagari), iast: sec.items.flatMap((x) => x.iast) }
    : { devanagari: sec.bharata.flatMap((b) => b.devanagari), iast: sec.bharata.flatMap((b) => b.iast) };
  const translation: ReactNode[] = [];
  if (sec.versesOnly) {
    sec.items.forEach((x) => {
      x.en.forEach((e) => translation.push(<><span className="eye">{x.label}{x.pages ? ` · ${x.pages}` : ""}</span> <Rich p={e} /></>));
      x.notes.forEach((n) => addNote(translation.length - 1, n));
    });
  } else {
    sec.bharata.forEach((b) => {
      b.en.forEach((e, j) => translation.push(<>{j === 0 && <span className="eye">{b.label.replace(/^Bharata · /, "")} </span>}<Rich p={e} /></>));
      if (!b.en.length) translation.push(<><span className="eye">{b.label.replace(/^Bharata · /, "")} </span><em>The English for this passage has not yet been supplied.</em></>);
      b.notes.forEach((n) => addNote(translation.length - 1, n));
    });
  }
  const comm = !sec.versesOnly && sec.items.length > 0;
  return {
    kind: "segment", meta, key, referenceLabel: `Section ${key}`, referenceMore: [h.reference, `Chapter ${ch.n}`, ...(sec.pages ? [`GOS vol. 1, ${sec.pages}`] : []), meta.version],
    heading: h.title,
    division: { id: `c${ch.n}`, eyebrow: `Chapter ${ch.n} · ${AB_CHAPTER_TITLES[ch.n]?.sanskrit ?? ""}`, title: AB_CHAPTER_TITLES[ch.n]?.title ?? "" },
    firstInDivision: ch.sections[0].key === key,
    lead: sec.intro.length ? { title: sec.versesOnly ? "Abhinavagupta’s opening verses" : "Introduction", pages: "", body: <>{sec.intro.map((p, i) => <p key={i}><Rich p={p} /></p>)}</> } : undefined,
    source: { ...source, unproofed: true },
    translation, notesByParagraph: byPara, notes,
    commentary: comm
      ? {
          english: sec.items.map((x, i) => <AbItemView key={i} x={x} />),
          sanskrit: commentaryIsSource ? null : sec.items.map((x) => `${x.label}${x.pages ? ` · ${x.pages}` : ""}\n${x.iast.join("\n")}`),
          devanagari: commentaryIsSource ? null : sec.items.map((x) => `${x.label}\n${x.devanagari.join("\n")}`),
          label: "Abhinavagupta’s Abhinavabhāratī",
        }
      : { english: null, sanskrit: null, label: "" },
    apparatus: NO_APPARATUS,
    study: { any: false },
    ...c,
  };
}

function rasaPage(key: string, meta: Meta): PageModel | null {
  if (key === "front/note" || abIsKey(key)) return abPage(key, meta);
  if (key === "front/introduction") {
    return {
      kind: "matter", meta, key, eyebrow: "Abhinavabhāratī · Nāṭyaśāstra 6", title: "Note and introduction", citation: matterCite(meta, key, "Note and introduction"),
      body: (
        <>
          <p className="meta">A complete translation of the rasa-sūtra section, with the commentary on Bharata’s verses 32–33 still in preparation.</p>
          {rasaFront().map((f, i) => (
            <section key={i} className="rasa-front">
              {f.heading && (f.paragraphs.length === 0 ? <h2 className="h2">{f.heading}</h2> : <h3 className="h3">{f.heading}</h3>)}
              {f.paragraphs.map((p, j) => <p key={j} className="commentary-p">{p}</p>)}
            </section>
          ))}
          <h2 className="h3">The seven parts</h2>
          <ol className="parts-list">
            {rasaParts().map((p) => (
              <li key={p.n}><Link href={`/t/${RASA}/${p.sections[0]}`}>{p.title}</Link> <span className="meta">{p.pages} · §{p.sections[0]}–§{p.sections[1]}</span></li>
            ))}
          </ol>
        </>
      ),
    };
  }
  const n = Number(key);
  const s = Number.isInteger(n) ? rasaSection(n) : undefined;
  if (!s) return null;
  const part = rasaParts().find((p) => p.n === s.part)!;
  const pn = publicNotes(s.notes, s.noteAfter);
  const notes: MarginNote[] = pn.map((x, i) => ({ n: i + 1, text: x.text }));
  const byPara: Record<number, MarginNote[]> = {};
  pn.forEach((x, i) => { (byPara[x.after - 1] ??= []).push(notes[i]); });
  const c = mk(meta, key, "section");
  return {
    kind: "segment", meta, key, referenceLabel: `Section ${s.n}`, referenceMore: [`Part ${s.part}`, `MS ed., ${s.pages}`, meta.version],
    heading: s.title,
    division: {
      id: `p${part.n}`, eyebrow: `Part ${part.n} · sections ${part.sections[0]}–${part.sections[1]}`, title: part.title,
      description: publicDescription(part.description),
      root: part.bharata ? { label: part.bharata.label, devanagari: [part.bharata.devanagari], iast: [part.bharata.iast], translation: [part.bharata.translation], notes: part.bharata.notes } : undefined,
    },
    firstInDivision: part.sections[0] === s.n,
    source: { devanagari: s.devanagari, iast: s.iast, unproofed: rasaUnverified().includes(s.n) },
    translation: s.translation, notesByParagraph: byPara, notes,
    commentary: { english: null, sanskrit: null, label: "" },
    apparatus: NO_APPARATUS,
    study: { any: false },
    ...c,
  };
}

/* ── Mahārthamañjarī (Visarga Edition) ──────────────────────────────── */

const mmNoteBlock = (n: Para[]) => n.map((x, i) => <p key={i} className="mm-note"><span className="eye">Note </span><Rich p={x} /></p>);

function MmUnitBlock({ u }: { u: MmUnit }) {
  return (
    <section className="sd-unit">
      <h2 className="h3">{mmUnitLabel(u)}</h2>
      <p className="deva" lang="sa">{verseLines(u.text.devanagari)}</p>
      <p className="iast iast--lg" lang="sa-Latn"><Rich p={u.text.iastRuns} /></p>
      <p className="tr tr--long"><Rich p={u.translation} /></p>
      {u.notes.map((n, i) => <p key={i} className="tnote tnote--rich"><span className="eye">Note </span><Rich p={n} /></p>)}
    </section>
  );
}

function mmPage(key: string, meta: Meta): PageModel | null {
  if (key === "front/about") {
    const nodes: React.ReactNode[] = [];
    let list: React.ReactNode[] = [];
    const flush = () => { if (list.length) nodes.push(<ul key={`u${nodes.length}`} className="plain-list">{list}</ul>); list = []; };
    mmAbout().forEach((a, i) => {
      if (a.kind === "li") list.push(<li key={i}><Rich p={a.runs} /></li>);
      else if (a.kind === "p") { flush(); nodes.push(<p key={i} className="commentary-p"><Rich p={a.runs} /></p>); }
    });
    flush();
    const conc = mmConcordance();
    return {
      kind: "matter", meta, key, eyebrow: "Maheśvarānanda · Mahārthamañjarī", title: "About this translation", citation: matterCite(meta, key, "About this translation"),
      body: (
        <>
          {nodes}
          <h2 className="h3">Concordance of verse numbers</h2>
          {conc.intro.map((p, i) => <p key={i} className="commentary-p"><Rich p={p} /></p>)}
          {conc.rows.length > 0 && (
            <table className="wit-table">
              <thead><tr>{conc.rows[0].map((h, j) => <th key={j}>{h}</th>)}</tr></thead>
              <tbody>{conc.rows.slice(1).map((r, j) => <tr key={j}>{r.map((c, k) => <td key={k}>{c}</td>)}</tr>)}</tbody>
            </table>
          )}
          {mmRootIntro().map((p, i) => <p key={i} className="commentary-p"><Rich p={p} /></p>)}
        </>
      ),
    };
  }
  if (key === "front/opening") {
    const o = mmOpening();
    return {
      kind: "matter", meta, key, eyebrow: "Maheśvarānanda · Parimala", title: "The Parimala begins", citation: matterCite(meta, key, "The Parimala begins"),
      body: (
        <>
          {o.intro.map((p, i) => <p key={i} className="divhead__desc"><Rich p={p} /></p>)}
          {o.units.map((u) => <MmUnitBlock key={`${u.kind}${u.n}`} u={u} />)}
        </>
      ),
    };
  }
  if (key === "back/closing") {
    const c = mmClosing();
    return {
      kind: "matter", meta, key, eyebrow: "Maheśvarānanda · Parimala", title: "The coming-down of the tantra, and colophon", citation: matterCite(meta, key, "The coming-down of the tantra, and colophon"),
      body: (
        <>
          {c.intro.map((p, i) => <p key={i} className="divhead__desc"><Rich p={p} /></p>)}
          {c.units.map((u) => <MmUnitBlock key={`${u.kind}${u.n}`} u={u} />)}
        </>
      ),
    };
  }
  const n = Number(key);
  const v = Number.isInteger(n) ? mmVerse(n) : undefined;
  if (!v) return null;
  const par = mmParimala(v.n);
  const notes: MarginNote[] = v.notes.map((p, i) => ({ n: i + 1, text: plain(p), items: [{ list: false, runs: p }], wide: plain(p).length > 380 }));
  const c = mk(meta, key, "verse");
  const label = (u: MmUnit) => mmUnitLabel(u);
  return {
    kind: "segment", meta, key, referenceLabel: `Verse ${v.n}`, referenceMore: [v.gatha ? `KSTS gāthā ${v.gatha}${v.pages ? `, ${v.pages}` : ""}` : "not in KSTS", "TSS 66 (1919)", meta.version],
    firstInDivision: false,
    source: {
      devanagari: [v.sanskrit.devanagari], iast: [v.sanskrit.iast], unproofed: true,
      prakrit: { label: v.prakrit ? "KSTS Prakrit, as printed" : "KSTS Prakrit", devanagari: v.prakrit?.devanagari ?? null, iast: v.prakrit?.iast ?? null, note: v.prakritNote?.replace(/^Prakrit: /, "Prakrit: ") },
    },
    translation: [<Rich key="t" p={v.translation} />],
    notesByParagraph: notes.length ? { 0: notes } : {},
    notes,
    commentary: {
      english: par.units.map((u) => (
        <div key={`${u.kind}${u.n}`} className="mm-unit">
          <p className="eye">{label(u)}</p>
          <p><Rich p={u.translation} /></p>
          {mmNoteBlock(u.notes)}
        </div>
      )),
      sanskrit: par.units.map((u) => `${label(u).split(":")[0]}. ${u.text.iast}`),
      devanagari: par.units.map((u) => `${label(u).split(":")[0]}. ${u.text.devanagari}`),
      label: "Maheśvarānanda’s Parimala",
    },
    apparatus: NO_APPARATUS,
    study: { any: false },
    ...c,
  };
}

/* ── Dharmakīrti's Nyāyabindu with Dharmottara's Ṭīkā (Visarga translation) ── */

function NbPassageView({ p }: { p: NbPassage }) {
  return (
    <section className="nb-pass">
      <h3 className="h3">{passageTitle(p)}</h3>
      <details className="pass-sa" open>
        <summary>Sanskrit</summary>
        <p lang="sa-Latn">{p.iast.join("\n")}</p>
      </details>
      {p.en.map((e, i) => <p key={i} className="commentary-p"><Rich p={e} /></p>)}
      {p.notes.map((n, i) => <p key={`n${i}`} className="mm-note"><span className="eye">Note </span><Rich p={n} /></p>)}
    </section>
  );
}

function NbUnitMatter({ u }: { u: NbUnit }) {
  return (
    <section className="sd-unit">
      <h2 className="h3">{u.label}{u.pages ? ` · ${u.pages}` : ""}</h2>
      {u.verses.map((v, i) => (
        <div key={i}>
          {v.devanagari.map((l, j) => <p key={j} className="deva src-line" lang="sa">{verseLines(l)}</p>)}
          {v.iast.map((l, j) => <p key={j} className="iast iast--lg src-line" lang="sa-Latn">{verseLines(l)}</p>)}
          <p className="tr tr--long"><Rich p={v.en} /></p>
        </div>
      ))}
      {u.notes.map((n, i) => <p key={i} className="mm-note"><span className="eye">Note </span><Rich p={n} /></p>)}
      {u.passages.map((p, i) => <NbPassageView key={i} p={p} />)}
    </section>
  );
}

function nbPage(key: string, meta: Meta): PageModel | null {
  if (key === "front/about") {
    const nodes: React.ReactNode[] = [];
    let list: React.ReactNode[] = [];
    const flush = () => { if (list.length) nodes.push(<ul key={`u${nodes.length}`} className="plain-list">{list}</ul>); list = []; };
    nbAbout().forEach((a, i) => {
      if (a.kind === "li") list.push(<li key={i}><Rich p={a.runs} /></li>);
      else { flush(); nodes.push(<p key={i} className="commentary-p"><Rich p={a.runs} /></p>); }
    });
    flush();
    return { kind: "matter", meta, key, eyebrow: "Dharmakīrti · Nyāyabindu", title: "About this translation", body: <>{nodes}</>, citation: matterCite(meta, key, "About this translation") };
  }
  if (key === "front/opening") {
    const u = nbOpening();
    return {
      kind: "matter", meta, key, eyebrow: "Dharmottara · Ṭīkā", title: "Dharmottara’s opening verse", citation: matterCite(meta, key, "Dharmottara’s opening verse"),
      body: <>{u.lead && u.lead.paras.map((p, i) => <p key={i} className="divhead__desc"><Rich p={p} /></p>)}<NbUnitMatter u={u} /></>,
    };
  }
  if (key === "back/closing") {
    return { kind: "matter", meta, key, eyebrow: "Dharmottara · Ṭīkā", title: "Closing verses", citation: matterCite(meta, key, "Closing verses"), body: <>{nbClosing().map((u, i) => <NbUnitMatter key={i} u={u} />)}</> };
  }
  const u = nbSutra(key);
  if (!u) return null;
  const ch = NB_CHAPTERS[chapterOf(key) - 1];
  const notes: MarginNote[] = u.notes.map((n, i) => ({ n: i + 1, text: plain(n), items: [{ list: false, runs: n }], wide: plain(n).length > 380 }));
  const pv = parseVariants([...u.variants, ...u.passages.flatMap((p) => p.variants)]);
  const c = mk(meta, key, "sūtra");
  return {
    kind: "segment", meta, key, referenceLabel: `Sūtra ${key}`, referenceMore: [`Chapter ${["", "I", "II", "III"][ch.n]}`, ...(u.pages ? [`KSS 22, ${u.pages}`] : []), meta.version],
    division: { id: `c${ch.n}`, eyebrow: `Chapter ${["", "I", "II", "III"][ch.n]} · ${ch.sanskrit}`, title: ch.title },
    firstInDivision: key.endsWith(".1") && key.split(".")[1] === "1",
    lead: u.lead ? { title: u.lead.title, pages: "", body: <>{u.lead.paras.map((p, i) => <p key={i}><Rich p={p} /></p>)}</> } : undefined,
    source: { devanagari: u.verses.flatMap((v) => v.devanagari), iast: u.verses.flatMap((v) => v.iast), unproofed: true },
    translation: u.verses.map((v, i) => <Rich key={i} p={v.en} />),
    notesByParagraph: notes.length ? { 0: notes } : {},
    notes,
    commentary: u.passages.length
      ? {
          english: u.passages.map((p, i) => <NbPassageView key={i} p={p} />),
          sanskrit: u.passages.map((p) => `${p.label}${p.pages ? ` · ${p.pages}` : ""}\n${p.iast.join("\n")}`),
          devanagari: u.passages.map((p) => `${p.label}\n${p.devanagari}`),
          label: "Dharmottara’s Ṭīkā",
        }
      : { english: null, sanskrit: null, label: "" },
    apparatus: pv.variants.length || pv.remarks.length
      ? { variants: pv.variants.map((v) => ({ lemma: v.lemma, reading: v.reading, sigla: v.sigla })), parallels: null, notes: pv.remarks, sigla: NB_SIGLA }
      : NO_APPARATUS,
    study: { any: false },
    ...c,
  };
}

/* ── Nyāyasūtra with Vātsyāyana's Bhāṣya (Visarga translation) ──────── */

function NsPassageView({ p }: { p: NsPassage }) {
  return (
    <section className="nb-pass">
      <h3 className="h3">{nsPassageTitle(p)}</h3>
      {p.chunks.flatMap((c, i) => c.en.map((e, j) => <p key={`${i}.${j}`} className="commentary-p"><Rich p={e} /></p>))}
      {p.notes.map((n, i) => <p key={`n${i}`} className="mm-note">{i === 0 && <span className="eye">Note </span>}<Rich p={n} /></p>)}
      {p.closing.map((c, i) => <p key={`c${i}`} className="commentary-p"><Rich p={c} /></p>)}
    </section>
  );
}

function NsGroupView({ g }: { g: NsGroup }) {
  return (
    <section>
      <h2 className="h3">{g.title}{g.pages ? ` · ${g.pages}` : ""}</h2>
      {g.lines.map((l, i) => <p key={i} className="commentary-p"><Rich p={l} /></p>)}
      {g.later.map((l, i) => <p key={`l${i}`} className="meta">Later commentaries: {l}</p>)}
      {g.passages.map((p, i) => <NsPassageView key={i} p={p} />)}
    </section>
  );
}

function nsPage(key: string, meta: Meta): PageModel | null {
  if (key === "front/about") {
    const nodes: React.ReactNode[] = [];
    let list: React.ReactNode[] = [];
    const flush = () => { if (list.length) nodes.push(<ul key={`u${nodes.length}`} className="plain-list">{list}</ul>); list = []; };
    nsAbout().forEach((a, i) => {
      if (a.kind === "li") list.push(<li key={i}><Rich p={a.runs} /></li>);
      else { flush(); nodes.push(<p key={i} className="commentary-p"><Rich p={a.runs} /></p>); }
    });
    flush();
    return { kind: "matter", meta, key, eyebrow: "Nyāyasūtra · Nyāyabhāṣya", title: "About this translation", body: <>{nodes}</>, citation: matterCite(meta, key, "About this translation") };
  }
  if (key === "front/instalments") {
    return {
      kind: "matter", meta, key, eyebrow: "Nyāyasūtra · Nyāyabhāṣya", title: "The thirty instalments", citation: matterCite(meta, key, "The thirty instalments"),
      body: (
        <>
          {nsPlan().map((p, i) => <p key={i} className="commentary-p"><Rich p={p} /></p>)}
          <ol className="parts-list">
            {nsInstalments().map((x) => {
              const first = nsSutras().find((u) => u.instalment === x.n);
              return <li key={x.n}>{first ? <Link href={`/t/${NS}/${first.key}`}>{x.title}</Link> : x.title} <span className="meta">Adhyāya {x.adhyaya}, āhnika {x.ahnika} · {x.covers} · pp. {x.pages}</span></li>;
            })}
          </ol>
        </>
      ),
    };
  }
  const u = nsSutra(key);
  if (!u) return null;
  const a = adhyayaOf(key);
  const div = nsDivisions().find((d) => d.keys.includes(key))!;
  const notes: MarginNote[] = u.notes.map((n, i) => ({ n: i + 1, text: plain(n), items: [{ list: false, runs: n }], wide: plain(n).length > 380 }));
  const c = mk(meta, key, "sūtra");
  const passages = nsAllPassages(u);
  const remarks = nsRemarks(u);
  const sutraTitle = u.tag ? `${u.tag}` : undefined;
  return {
    kind: "segment", meta, key, referenceLabel: `Sūtra ${key}`, referenceMore: [`Adhyāya ${NS_ADHYAYA[a]}`, `Āhnika ${div.ahnika}`, ...(u.pages ? [`Thakur, ${u.pages}`] : []), meta.version],
    heading: sutraTitle,
    division: { id: div.id, eyebrow: `Adhyāya ${NS_ADHYAYA[a]} · Āhnika ${div.ahnika}`, title: `Adhyāya ${a}, āhnika ${div.ahnika}` },
    firstInDivision: div.keys[0] === key,
    lead: u.lead ? { title: u.lead.title, pages: "", body: <>{u.lead.paras.map((p, i) => <p key={i}><Rich p={p} /></p>)}</> } : undefined,
    source: { devanagari: [u.verse.devanagari], iast: u.verse.iast, unproofed: true },
    translation: [<Rich key={0} p={u.verse.en} />],
    notesByParagraph: notes.length ? { 0: notes } : {},
    notes,
    commentary: passages.length || u.before.length
      ? {
          english: [...u.before.map((g, i) => <NsGroupView key={`g${i}`} g={g} />), ...u.passages.map((p, i) => <NsPassageView key={i} p={p} />)],
          sanskrit: passages.map((p) => `${nsPassageTitle(p)}\n${p.chunks.flatMap((x) => x.iast).join("\n")}`),
          devanagari: passages.map((p) => `${p.label}\n${p.chunks.map((x) => x.devanagari).join("\n")}`),
          label: "Vātsyāyana’s Bhāṣya",
        }
      : { english: null, sanskrit: null, label: "" },
    apparatus: remarks.length ? { variants: [], parallels: null, notes: remarks, sigla: NS_SIGLA } : NO_APPARATUS,
    study: { any: false },
    ...c,
  };
}

/* ── Utpaladeva's Siddhitrayī (Visarga translation) ────────────────── */

function SiddhiMatter({ m }: { m: SMatter }) {
  const passage = (x: SPassage, i: number) => (
    <div key={i}>
      <p className="deva" lang="sa">{verseLines(x.devanagari)}</p>
      <p className="iast iast--lg" lang="sa-Latn">{verseLines(x.iast)}</p>
      {x.en.map((e, j) => <p key={j} className="tr tr--long"><Rich p={e} /></p>)}
    </div>
  );
  return (
    <section className="sd-unit">
      <h2 className="h3">{m.label}{m.pages ? ` · ${m.pages}` : ""}</h2>
      {m.verses.map((v, i) => (
        <div key={`v${i}`}>
          {v.devanagari.map((l, j) => <p key={j} className="deva" lang="sa">{verseLines(l)}</p>)}
          {v.iast.map((l, j) => <p key={j} className="iast iast--lg" lang="sa-Latn">{verseLines(l)}</p>)}
          <p className="tr tr--long"><Rich p={v.en} /></p>
        </div>
      ))}
      {m.prose.map(passage)}
      {m.notes.map((n, i) => <p key={i} className="tnote tnote--rich"><span className="eye">Note </span>{n}</p>)}
    </section>
  );
}

function siddhiPage(slug: SiddhiSlug, key: string, meta: Meta): PageModel | null {
  const text = siddhiText(slug);
  if (key === "front/about") {
    const nodes: React.ReactNode[] = [];
    let list: React.ReactNode[] = [];
    const flush = () => { if (list.length) nodes.push(<ul key={`u${nodes.length}`} className="plain-list">{list}</ul>); list = []; };
    siddhiAbout().forEach((a, i) => {
      if (a.kind === "li") list.push(<li key={i}><Rich p={a.runs} /></li>);
      else { flush(); nodes.push(<p key={i} className="commentary-p"><Rich p={a.runs} /></p>); }
    });
    flush();
    return { kind: "matter", meta, key, eyebrow: "Utpaladeva · Siddhitrayī", title: "About this translation", body: <>{nodes}</>, citation: matterCite(meta, key, "About this translation") };
  }
  if (key === "front/opening") {
    return { kind: "matter", meta, key, eyebrow: `Utpaladeva · ${text.title}`, title: "Title", body: text.front ? <SiddhiMatter m={text.front} /> : <></>, citation: matterCite(meta, key, "Title") };
  }
  if (key === "back/closing") {
    return { kind: "matter", meta, key, eyebrow: `Utpaladeva · ${text.title}`, title: slug === "sambandhasiddhi" ? "Colophon and editor’s verse" : "Colophon", body: <>{text.back.map((m, i) => <SiddhiMatter key={i} m={m} />)}</>, citation: matterCite(meta, key, "Colophon") };
  }
  const n = Number(key);
  const it = Number.isInteger(n) ? siddhiItem(slug, n) : undefined;
  if (!it) return null;
  const next = siddhiItem(slug, it.key + 1);
  const verse = it.verses.length > 0;
  const passages = it.prose;
  const notes: MarginNote[] = it.notes.map((t, i) => ({ n: i + 1, text: t, items: [{ list: false, runs: [{ t }] }], wide: t.length > 380 }));
  const c = mk(meta, key, "part");
  const vrttiBy = text.vrttiBy;
  const sharedNote = verse && !it.vrtti.length && next?.vrttiLabel ? `${vrttiBy.replace("’s vṛtti", "")}’s vṛtti on these kārikās is given with the next part.` : undefined;
  return {
    kind: "segment", meta, key, referenceLabel: `Part ${it.key}`, heading: siddhiHeading(it),
    referenceMore: [...(it.pages ? [`KSTS 34, ${it.pages}`] : []), meta.version],
    firstInDivision: false,
    lead: it.lead ? { title: it.lead.title, pages: it.lead.pages, body: <>{it.lead.paras.map((p, i) => <p key={i}><Rich p={p} /></p>)}</> } : undefined,
    source: verse
      ? { devanagari: it.verses.flatMap((v) => v.devanagari), iast: it.verses.flatMap((v) => v.iast), unproofed: true }
      : { devanagari: passages.map((x) => x.devanagari), iast: passages.map((x) => x.iast), unproofed: true },
    translation: verse ? it.verses.map((v, i) => <Rich key={i} p={v.en} />) : passages.flatMap((x, i) => x.en.map((e, j) => <Rich key={`${i}-${j}`} p={e} />)),
    notesByParagraph: notes.length ? { 0: notes } : {},
    notes,
    commentary: it.vrtti.length
      ? {
          english: it.vrtti.flatMap((x, i) => x.en.map((e, j) => <p key={`${i}-${j}`}><Rich p={e} /></p>)),
          sanskrit: it.vrtti.map((x) => x.iast),
          devanagari: it.vrtti.map((x) => x.devanagari),
          label: it.vrttiLabel ? it.vrttiLabel.replace(/\*\*/g, "").replace(/^Vṛtti/, vrttiBy) : vrttiBy,
        }
      : { english: null, sanskrit: null, label: "", note: sharedNote },
    apparatus: NO_APPARATUS,
    study: { any: false },
    ...c,
  };
}

/* ── Spandakārikā with the Nirṇaya (Visarga translation) ────────────── */

function NnQuoteView({ q }: { q: NnQuote }) {
  return (
    <div className="nn-quote">
      {q.verses.map((v, i) => (
        <div key={i}>
          <p className="deva deva--under" lang="sa">{verseLines(v.devanagari)}</p>
          <p className="iast" lang="sa-Latn"><Rich p={v.iastRuns} /></p>
        </div>
      ))}
      {q.translation.map((t, i) => <p key={i} className="tr tr--long"><Rich p={t} /></p>)}
    </div>
  );
}

function NnExtras({ extras }: { extras: NnExtra[] }) {
  const out: React.ReactNode[] = [];
  let list: Para[] = [];
  const flush = () => { if (list.length) out.push(<ul key={`l${out.length}`} className="tnote__list">{list.map((r, j) => <li key={j}><Rich p={r} /></li>)}</ul>); list = []; };
  extras.forEach((e, k) => {
    if (e.kind === "item") { list.push(e.runs); return; }
    flush();
    if (e.kind === "note") out.push(<p key={k} className="tnote"><Rich p={e.runs} /></p>);
    else if (e.kind === "text") out.push(<p key={k}><Rich p={e.runs} /></p>);
    else out.push(<NnQuoteView key={k} q={e.quote} />);
  });
  flush();
  return <>{out}</>;
}

/** One numbered paragraph of the commentary: its heading, the translation, then notes and quoted verses. */
function NnUnitView({ u }: { u: NnUnit }) {
  return (
    <div className="nn-unit">
      <p className="nn-unit__h">{u.label && <span className="nn-unit__n">{u.label}</span>} {u.title}{u.pages && <span className="meta"> ({u.pages})</span>}</p>
      {u.translation.map((t, i) => <p key={i}><Rich p={t} /></p>)}
      <NnExtras extras={u.extras} />
    </div>
  );
}

const unitsOf = (secs: (NnSection | null | undefined)[]) => secs.flatMap((s) => s?.units ?? []);

function snPage(key: string, meta: Meta): PageModel | null {
  const cite = (u: string) => matterCite(meta, key, u);
  if (key === "front/about") {
    const nodes: React.ReactNode[] = [];
    let list: React.ReactNode[] = [];
    const flush = () => { if (list.length) nodes.push(<ul key={`u${nodes.length}`} className="plain-list">{list}</ul>); list = []; };
    nnAbout().forEach((a, i) => {
      if (a.kind === "li") list.push(<li key={i}><Rich p={a.runs} /></li>);
      else { flush(); nodes.push(<p key={i} className="commentary-p"><Rich p={a.runs} /></p>); }
    });
    flush();
    return { kind: "matter", meta, key, eyebrow: "Kṣemarāja · Spanda-nirṇaya", title: "About this translation", body: <>{nodes}</>, citation: cite("About this translation") };
  }
  if (key === "front/opening") {
    return {
      kind: "matter", meta, key, eyebrow: "Kṣemarāja · Spanda-nirṇaya", title: "Opening verses and introduction", citation: cite("Opening verses"),
      body: (
        <>
          {nnOpening().map((s) => (
            <section key={s.heading}>
              <h2 className="h3">{s.heading}</h2>
              {s.units.map((u, i) => (
                <div key={i}>
                  <NnUnitView u={u} />
                  <p className="deva deva--under" lang="sa">{verseLines(u.devanagari)}</p>
                  <p className="iast" lang="sa-Latn"><Rich p={u.iastRuns} /></p>
                </div>
              ))}
            </section>
          ))}
        </>
      ),
    };
  }
  if (key === "back/epilogue") {
    return {
      kind: "matter", meta, key, eyebrow: "Kṣemarāja · Spanda-nirṇaya", title: "Closing verses and colophon", citation: cite("Closing verses"),
      body: (
        <>
          {nnClosing().map((s) => (
            <section key={s.heading}>
              <h2 className="h3">{s.heading.replace(/ · p+\. [\d–]+$/, "")}</h2>
              {s.preface.map((e, i) => (e.kind === "quote" ? <NnQuoteView key={i} q={e.quote} /> : e.kind === "note" ? <p key={i} className="tnote"><Rich p={e.runs} /></p> : <p key={i}><Rich p={e.runs} /></p>))}
              {s.units.map((u, i) => (
                <div key={i}>
                  <NnUnitView u={u} />
                  <p className="deva deva--under" lang="sa">{verseLines(u.devanagari)}</p>
                  <p className="iast" lang="sa-Latn"><Rich p={u.iastRuns} /></p>
                </div>
              ))}
            </section>
          ))}
        </>
      ),
    };
  }
  const m = /^([123])\.(\d+)$/.exec(key);
  const k = m ? snKarika(Number(m[1]), Number(m[2])) : undefined;
  const nn = nnVerses().get(key);
  if (!k || !nn) return null;
  const sec = k.section!;
  const blocks = [k.verse, k.commentary, k.introduction];
  const variants = blocks.flatMap((b) => variantsOf(b as never)).map((v) => ({ lemma: v.lemma, reading: v.reading, sigla: v.sigla }));
  const enotes = blocks.flatMap((b) => editionNotesOf(b as never));
  const sigla = [...new Set(variants.flatMap((v) => v.sigla ?? []))];
  const units = unitsOf([nn.lead, nn.commentary]);
  const c = mk(meta, key, "kārikā");
  const pageNo = k.verse?.pages?.[0]?.n ?? k.commentary?.pages?.[0]?.n;
  const lead = nnLeadText(nn.instalment, nn.lead);
  const notes: MarginNote[] = nn.notes.map((n, i) => ({ n: i + 1, text: n.map((r) => r.t).join(""), items: [{ list: false, runs: n }], wide: true }));
  return {
    kind: "segment", meta, key, referenceLabel: `Kārikā ${key}`,
    referenceMore: [`${ORD[sec]} niḥṣyanda`, `KSTS 42 (1925)${pageNo ? `, p. ${pageNo}` : ""}`, meta.version],
    division: {
      id: `s${sec}`, eyebrow: `${ORD[sec]} niḥṣyanda · kārikās ${sec}.1–${sec}.${[0, 25, 7, 19][sec]}`, title: SECTION_NAMES[sec],
      note: st(snIntro(sec)?.verse) ? { label: "Kṣemarāja’s overview of this niḥṣyanda, in Sanskrit", text: st(snIntro(sec)?.verse) } : undefined,
    },
    firstInDivision: k.n === 1,
    lead: nn.firstOfInstalment ? { title: nn.instalment.title, pages: nn.instalment.pages, body: <>{lead.map((p, i) => <p key={i}><Rich p={p} /></p>)}</> } : undefined,
    source: { devanagari: [nn.verse.devanagari], iast: [nn.verse.iast], unproofed: false },
    translation: nn.translation.length ? nn.translation.map((t, i) => <Rich key={i} p={t} />) : null,
    translationNote: nn.translatedWithNext ? `Translated together with ${nn.groupRefs[nn.groupRefs.length - 1]}, below.` : undefined,
    notesByParagraph: notes.length ? { [Math.max(0, nn.translation.length - 1)]: notes } : {}, notes,
    commentary: {
      english: units.length ? units.map((u, i) => <NnUnitView key={i} u={u} />) : null,
      sanskrit: units.length ? units.map((u) => u.iast) : null,
      devanagari: units.length ? units.map((u) => u.devanagari) : null,
      label: "Kṣemarāja’s Nirṇaya",
      note: !nn.isLastOfGroup ? `Printed together with ${nn.groupRefs[nn.groupRefs.length - 1]}: the commentary follows the last verse of the group.` : undefined,
    },
    apparatus: {
      variants, parallels: null, notes: enotes,
      sigla: sigla.length ? `Sigla used here: ${sigla.join(", ")}. Their key is given in the 1925 edition and is not yet transcribed on this site.` : null,
    },
    study: { any: false },
    ...c,
  };
}

void snEnd;

/* ── Spandasaṃdoha (Visarga Edition) ────────────────────────────────── */

const noteText = (n: NoteItem[]) => n.map((i) => i.runs.map((r) => r.t).join("")).join(" ");
const toNotes = (notes: NoteItem[][]): MarginNote[] =>
  notes.map((n, i) => ({ n: i + 1, text: noteText(n), items: n, wide: noteText(n).length > 380 || n.some((x) => x.list) || n.length > 1 }));

function UnitBlock({ u }: { u: SdUnit }) {
  return (
    <section className="sd-unit">
      <h2 className="h3">{u.label}{u.pages ? ` · ${u.pages}` : ""}</h2>
      {u.devanagari && <p className="deva" lang="sa">{verseLines(u.devanagari)}</p>}
      <p className="iast iast--lg" lang="sa-Latn"><Rich p={u.iastRuns} /></p>
      {u.translation.map((t, i) => <p key={i} className="tr tr--long"><Rich p={t} /></p>)}
      {u.notes.map((n, i) => <NoteBlock key={i} items={n} />)}
    </section>
  );
}

function NoteBlock({ items }: { items: NoteItem[] }) {
  const out: React.ReactNode[] = [];
  let list: NoteItem[] = [];
  const flush = () => { if (list.length) out.push(<ul key={`l${out.length}`} className="tnote__list">{list.map((x, j) => <li key={j}><Rich p={x.runs} /></li>)}</ul>); list = []; };
  items.forEach((it, k) => {
    if (it.list) { list.push(it); return; }
    flush();
    out.push(<p key={k}>{k === 0 && <span className="eye">Note </span>}<Rich p={it.runs} /></p>);
  });
  flush();
  return <div className="tnote tnote--rich">{out}</div>;
}

function sdPage(key: string, meta: Meta): PageModel | null {
  if (key === "front/about") {
    const about = sdAbout();
    const nodes: React.ReactNode[] = [];
    let list: React.ReactNode[] = [];
    const flush = () => { if (list.length) nodes.push(<ul key={`u${nodes.length}`} className="plain-list">{list}</ul>); list = []; };
    about.forEach((a, i) => {
      if (a.kind === "li") list.push(<li key={i}><Rich p={a.runs} /></li>);
      else { flush(); nodes.push(<p key={i} className="commentary-p"><Rich p={a.runs} /></p>); }
    });
    flush();
    return { kind: "matter", meta, key, eyebrow: "Kṣemarāja · Spandasaṃdoha", title: "About this translation", body: <>{nodes}</>, citation: matterCite(meta, key, "About this translation") };
  }
  if (key === "front/root") {
    const r = sdRoot();
    return {
      kind: "matter", meta, key, eyebrow: "Spandakārikā 1.1", title: "The root text", citation: matterCite(meta, key, "The root text"),
      body: (
        <>
          <p className="deva" lang="sa">{verseLines(r.devanagari)}</p>
          <p className="iast iast--lg" lang="sa-Latn"><Rich p={r.iastRuns} /></p>
          <p className="tr tr--lead"><Rich p={r.translation} /></p>
          {r.notes.map((n, i) => <NoteBlock key={i} items={n} />)}
        </>
      ),
    };
  }
  if (key === "front/opening") {
    const sec = sdSections()[0];
    return {
      kind: "matter", meta, key, eyebrow: `§${sec.n} · ${sec.pages}`, title: `Kṣemarāja’s opening verses`, citation: matterCite(meta, key, "Opening verses"),
      body: (
        <>
          {sec.intro.map((p, i) => <p key={i} className="divhead__desc"><Rich p={p} /></p>)}
          {sdOpeningUnits().map((u) => <UnitBlock key={u.key} u={u} />)}
        </>
      ),
    };
  }
  if (key === "back/closing") {
    const c = sdClosing();
    return {
      kind: "matter", meta, key, eyebrow: "Kṣemarāja · Spandasaṃdoha", title: "Closing verses and colophon", citation: matterCite(meta, key, "Closing verses"),
      body: (
        <>
          {c.intro.map((p, i) => <p key={i} className="divhead__desc"><Rich p={p} /></p>)}
          {c.units.map((u) => <UnitBlock key={u.key} u={u} />)}
        </>
      ),
    };
  }
  const n = Number(key);
  const u = Number.isInteger(n) ? sdPara(n) : undefined;
  if (!u) return null;
  const sec = u.section;
  const first = sec.units.find((x) => x.kind === "para")!.n === u.n;
  const notes = toNotes(u.notes);
  const c = mk(meta, key, "paragraph");
  return {
    kind: "segment", meta, key, referenceLabel: `Paragraph ${u.n}`, referenceMore: [`§${sec.n}`, SD_PAGES(u.pages), meta.version],
    heading: u.title ?? undefined,
    division: {
      id: `s${sec.n}`, eyebrow: `§${sec.n} · ${sec.pages}`, title: sec.title,
      description: sec.intro.length ? <>{sec.intro.map((p, i) => <span key={i}>{i > 0 && <br />}<Rich p={p} /></span>)}</> : undefined,
    },
    firstInDivision: first,
    source: { devanagari: [u.devanagari], iast: [u.iast], unproofed: false },
    translation: u.translation.map((t, i) => <Rich key={i} p={t} />),
    notesByParagraph: notes.length ? { [u.translation.length - 1]: notes } : {},
    notes,
    commentary: { english: null, sanskrit: null, label: "" },
    apparatus: NO_APPARATUS,
    study: { any: false },
    ...c,
  };
}

/* ── Vātūlanātha-sūtras (Visarga Edition) ───────────────────────────── */

const vnNotes = (items: NoteItem[]): MarginNote[] =>
  items.map((it, i) => ({ n: i + 1, text: it.runs.map((r) => r.t).join(""), items: [{ list: false, runs: it.runs }], wide: it.runs.map((r) => r.t).join("").length > 380 }));

function VnUnitBlock({ u, label }: { u: VnUnit; label?: string }) {
  return (
    <section className="sd-unit">
      {label && <h2 className="h3">{label}</h2>}
      <p className="deva" lang="sa">{verseLines(u.devanagari)}</p>
      <p className="iast iast--lg" lang="sa-Latn"><Rich p={u.iastRuns} /></p>
      <p className="tr tr--long"><Rich p={u.english} /></p>
    </section>
  );
}

const VnNoteList = ({ items }: { items: NoteItem[] }) => (
  <>
    <h2 className="h3">Notes</h2>
    <ul className="tnote__list">{items.map((n, i) => <li key={i}><Rich p={n.runs} /></li>)}</ul>
  </>
);

function vnPage(key: string, meta: Meta): PageModel | null {
  if (key === "front/about") {
    const nodes: React.ReactNode[] = about_nodes();
    const corr = vnCorrections();
    return {
      kind: "matter", meta, key, eyebrow: "Anantaśakti · Vātūlanātha-sūtras", title: "About this edition", citation: matterCite(meta, key, "About this edition"),
      body: (
        <>
          {nodes}
          <details className="more">
            <summary>Corrections to the e-text ({corr.items.length})</summary>
            <p className="meta">Departures from the Muktabodha e-text that need no editorial decision. Each typo was checked against the printed volume.</p>
            <ul className="plain-list" lang="sa-Latn">
              {corr.items.map((c, i) => <li key={i}><span className="sigla">{c.segment.replace("vns.", "")}</span> <em>{c.from}</em> → <em>{c.to}</em>{c.note ? <span className="meta"> · {c.note}</span> : null}</li>)}
            </ul>
          </details>
        </>
      ),
    };
  }
  if (key === "front/opening") {
    const o = vnOpening();
    const [invocation, titleLine, ...verses] = o.units;
    return {
      kind: "matter", meta, key, eyebrow: "Anantaśakti · Maṅgala", title: "Opening verses and introduction", citation: matterCite(meta, key, "Opening verses and introduction"),
      body: (
        <>
          <p className="divhead__desc"><Rich p={o.intro} /></p>
          <VnUnitBlock u={invocation} />
          <VnUnitBlock u={titleLine} />
          {verses.map((u, i) => <VnUnitBlock key={i} u={u} label={`Verse ${i + 1}`} />)}
          <h2 className="h2">Introduction to the sūtras</h2>
          <VnUnitBlock u={o.introduction} />
          <VnNoteList items={o.notes} />
          <h2 className="h3">Apparatus</h2>
          <ApparatusEntries entries={o.apparatus} />
          <p className="meta">Sigla. {vnSiglaLine()}</p>
        </>
      ),
    };
  }
  if (key === "back/colophon") {
    const c = vnConclusion();
    return {
      kind: "matter", meta, key, eyebrow: "Anantaśakti · Vātūlanātha-sūtras", title: "Conclusion and colophons", citation: matterCite(meta, key, "Conclusion and colophons"),
      body: (
        <>
          <p className="divhead__desc"><Rich p={c.intro} /></p>
          {c.units.map((u, i) => <VnUnitBlock key={i} u={u} />)}
          <VnNoteList items={c.notes} />
        </>
      ),
    };
  }
  const n = Number(key);
  const s = Number.isInteger(n) ? vnSutra(n) : undefined;
  if (!s) return null;
  const g = vnGroupOf(s.n);
  const notes = vnNotes(s.notes);
  const c = mk(meta, key, "sūtra");
  const title = s.title;
  return {
    kind: "segment", meta, key, referenceLabel: `Sūtra ${s.n}`, referenceMore: [g.title, "KSTS 39 (1923)", meta.version],
    heading: title,
    division: { id: `g${g.first}`, eyebrow: `Group ${vnGroups().indexOf(g) + 1} of ${vnGroups().length}`, title: g.title, description: <Rich p={g.intro} /> },
    firstInDivision: s.n === g.first,
    source: { devanagari: [s.sutra.devanagari], iast: [s.sutra.iast], unproofed: true },
    translation: [<Rich key="t" p={s.sutra.english} />],
    notesByParagraph: notes.length ? { 0: notes } : {},
    notes,
    commentary: {
      english: [
        ...(s.lead ? [<p key="lead"><span className="eye">Lead-in </span><Rich p={s.lead.english} /></p>] : []),
        ...s.vrtti.map((u, i) => <p key={i}><Rich p={u.english} /></p>),
      ],
      sanskrit: [...(s.lead ? [s.lead.iast] : []), ...s.vrtti.map((u) => u.iast)],
      devanagari: [...(s.lead ? [s.lead.devanagari] : []), ...s.vrtti.map((u) => u.devanagari)],
      label: "Anantaśakti’s Vṛtti",
    },
    apparatus: s.apparatus.length ? { variants: [], parallels: null, notes: [], sigla: vnSiglaLine(), entries: s.apparatus } : NO_APPARATUS,
    study: { any: false },
    ...c,
  };
}

function about_nodes(): React.ReactNode[] {
  return vnAbout().map((a, i) =>
    a.kind === "p" ? (
      // The editors' working paragraph on the YAML format is replaced here by a plain statement of what the apparatus holds.
      plain(a.runs).startsWith("Apparatus.") ? (
        <p key={i} className="commentary-p"><strong>Apparatus.</strong> Wherever a reading or construal is uncertain, the notes are followed by an apparatus: every Sanskrit reading with its sigla, and every English rendering on record (the one used here, earlier translators’, and withdrawn ones). Each question is marked open or settled.</p>
      ) : (
        <p key={i} className="commentary-p"><Rich p={a.runs} /></p>
      )
    ) : (
      <table key={i} className="wit-table">
        <thead><tr>{a.rows[0].map((h, j) => <th key={j}>{h}</th>)}</tr></thead>
        <tbody>{a.rows.slice(1).map((r, j) => <tr key={j}>{r.map((c, k) => <td key={k}><Rich p={runs(c)} /></td>)}</tr>)}</tbody>
      </table>
    ),
  );
}

/* ── Vākyapadīya, Kāṇḍa I (Visarga Edition) ─────────────────────────── */

const restRuns = (r: VkRest): Para => (r.runs ? r.runs : [{ t: (r.lines ?? []).join(" / "), ...(r.kind === "iast" ? { em: true as const } : {}) }]);
const vkNotes = (rest: VkRest[]): MarginNote[] =>
  rest.map((r, i) => ({ n: i + 1, text: plain(restRuns(r)), items: [{ list: r.kind === "li", runs: restRuns(r) }], wide: plain(restRuns(r)).length > 380 }));

function VkRestBlock({ r }: { r: VkRest }) {
  if (r.kind === "deva") return <p className="deva" lang="sa">{(r.lines ?? []).join(" ")}</p>;
  if (r.kind === "iast") return <p className="iast" lang="sa-Latn">{(r.lines ?? []).join(" ")}</p>;
  return <p className="commentary-p"><Rich p={r.runs!} /></p>;
}

function VkItemBlock({ u }: { u: VkItem }) {
  return (
    <section className="sd-unit">
      {u.devanagari.map((l, i) => <p key={i} className="deva" lang="sa">{verseLines(l)}</p>)}
      {u.iast.map((l, i) => <p key={i} className="iast iast--lg" lang="sa-Latn">{verseLines(l)}</p>)}
      <p className="tr tr--long"><Rich p={u.english} /></p>
      {u.rest.map((r, i) => <VkRestBlock key={i} r={r} />)}
    </section>
  );
}

const vkGroupId = (g: { k: number; s?: number; first: number }) => (g.s ? `g${g.k}-${g.s}` : `g${g.k}-${g.first}`);
const vkRange = (g: { k: number; s?: number; first: number; last: number }) => (g.s ? `${g.k}.${g.s}.${g.first}–${g.k}.${g.s}.${g.last}` : `${g.k}.${g.first}–${g.k}.${g.last}`);

function vkPage(key: string, meta: Meta): PageModel | null {
  const mat = vkMatterKanda(key);
  if (mat) {
    const k = mat.k;
    const name = VK_PARTS[k].split(" · ")[0];
    if (mat.kind === "about") {
      return {
        kind: "matter", meta, key, eyebrow: `Bhartṛhari · ${VK_PARTS[k]}`, title: `About ${name}`, citation: matterCite(meta, key, `About ${name}`),
        body: <>{vkAboutOf(k).map((a, i) => (a.kind === "li" ? <ul key={i} className="plain-list"><li><Rich p={a.runs} /></li></ul> : <p key={i} className="commentary-p"><Rich p={a.runs} /></p>))}</>,
      };
    }
    return {
      kind: "matter", meta, key, eyebrow: `Bhartṛhari · ${VK_PARTS[k]}`, title: `Colophon of ${name}`, citation: matterCite(meta, key, `Colophon of ${name}`),
      body: <VkItemBlock u={vkColophon(k)} />,
    };
  }
  const v = vkVerseByKey(key);
  if (!v) return null;
  const g = vkGroupOf(v);
  const notes = vkNotes(v.rest);
  const c = mk(meta, key, "kārikā");
  return {
    kind: "segment", meta, key, referenceLabel: `Kārikā ${v.key}`,
    referenceMore: [VK_PARTS[v.k], ...(v.pages ? [`Poona ed. ${v.pages}`] : []), "Abhyankar–Limaye (Poona 1965)", meta.version],
    division: {
      id: vkGroupId(g), eyebrow: `${VK_PARTS[v.k].split(" · ")[0]} · ${vkRange(g)}`, title: g.s ? `${g.s}. ${g.title}` : g.title,
      ...(g.notes.length ? { description: <>{g.notes.map((p, i) => <Rich key={i} p={p} />)}</> } : {}),
    },
    firstInDivision: v.n === g.first,
    source: { devanagari: v.devanagari, iast: v.iast, unproofed: true },
    translation: [<Rich key="t" p={v.english} />],
    notesByParagraph: notes.length ? { 0: notes } : {},
    notes,
    commentary: { english: null, sanskrit: null, label: "" },
    apparatus: NO_APPARATUS,
    study: { any: false },
    ...c,
  };
}

/* ── Gauḍapādīya Kārikā with the Māṇḍūkya Upaniṣad (Visarga translation) ── */

function gkPage(key: string, meta: Meta): PageModel | null {
  const eyebrow = "Gauḍapāda · Kārikā with the Māṇḍūkya Upaniṣad";
  const matter = (title: string, body: React.ReactNode): PageModel => ({ kind: "matter", meta, key, eyebrow, title, citation: matterCite(meta, key, title), body });
  if (key === "front/about") {
    const out: React.ReactNode[] = [];
    let list: React.ReactNode[] = [];
    gkAbout().forEach((a, i) => {
      if (a.kind === "li") { list.push(<li key={i}><Rich p={a.runs} /></li>); return; }
      if (list.length) { out.push(<ul key={`l${i}`} className="plain-list">{list}</ul>); list = []; }
      out.push(<p key={i} className="commentary-p"><Rich p={a.runs} /></p>);
    });
    if (list.length) out.push(<ul key="l-end" className="plain-list">{list}</ul>);
    return matter("About this translation", <>{out}</>);
  }
  if (key === "back/instalments") {
    return matter("The instalments", (
      <>
        <p className="divhead__desc">The translation was made in seventeen instalments. Each is listed here with its place in the printed edition (page numbers are the edition’s).</p>
        {gkInstalments().map((x) => (
          <section key={x.n}>
            <h2 className="h3">Instalment {x.n}: {x.title}</h2>
            {x.intro.map((p, i) => <p key={i} className="commentary-p"><Rich p={p} /></p>)}
          </section>
        ))}
      </>
    ));
  }
  if (key === "back/questions") {
    return matter("Open questions", (
      <>
        <p className="divhead__desc">Points in the Sanskrit or the translation that the editors have still to settle, by instalment.</p>
        {gkInstalments().filter((x) => x.questions.length).map((x) => (
          <section key={x.n}>
            <h2 className="h3">Instalment {x.n}</h2>
            <ul className="plain-list">{x.questions.map((q, i) => <li key={i}><Rich p={q.runs} /></li>)}</ul>
          </section>
        ))}
      </>
    ));
  }
  if (key === "back/decisions") {
    const d = gkDecisions();
    return matter("Decisions for the whole text", (
      <>
        {d.intro && <p className="commentary-p"><Rich p={d.intro} /></p>}
        <ol className="plain-list">{d.items.map((q, i) => <li key={i}><Rich p={q} /></li>)}</ol>
      </>
    ));
  }
  const u = gkUnit(key);
  if (!u) return null;
  const pr = GK_PRAKARANAS[u.prakarana - 1];
  const sibling = gkUnits().filter((x) => x.prakarana === u.prakarana);
  const lines = <T,>(f: (x: { devanagari: string; iast: string; english: import("../../import/manuscript").Para }) => T) => [u.lead, { devanagari: u.devanagari, iast: u.iast, english: u.english }, u.colophon].filter((x): x is NonNullable<typeof x> => !!x).map(f);
  const notes = u.notes.map((it, i) => ({ n: i + 1, text: plain(it.runs), items: [{ list: false, runs: it.runs }], wide: plain(it.runs).length > 380 }));
  const c = mk(meta, key, gkIsMu(key) ? "section" : "kārikā");
  return {
    kind: "segment", meta, key, referenceLabel: gkIsMu(key) ? `Upaniṣad section ${key.slice(3)}` : `Kārikā ${key}`, referenceMore: [pr.name, "Karmarkar (1953)", meta.version],
    division: { id: `p${pr.n}`, eyebrow: `${pr.name} · ${pr.english}`, title: pr.name },
    firstInDivision: sibling[0].key === key,
    source: { devanagari: lines((x) => x.devanagari), iast: lines((x) => x.iast), unproofed: true },
    translation: lines((x) => <Rich key={x.iast} p={x.english} />),
    notesByParagraph: notes.length ? { [u.lead ? 1 : 0]: notes } : {},
    notes,
    commentary: { english: null, sanskrit: null, label: "" },
    apparatus: u.apparatus.length ? { variants: [], parallels: null, notes: [], sigla: null, interp: u.apparatus } : NO_APPARATUS,
    study: { any: false },
    ...c,
  };
}

/* ── Parātriṃśikāvivaraṇa (Visarga working translation) ── */

function ptPage(key: string, meta: Meta): PageModel | null {
  const eyebrow = "Abhinavagupta · Parātriṃśikāvivaraṇa";
  const matter = (title: string, body: React.ReactNode): PageModel => ({ kind: "matter", meta, key, eyebrow, title, citation: matterCite(meta, key, title), body });
  const list = (items: { kind: "p" | "li"; runs: import("../../import/manuscript").Para }[]) => {
    const out: React.ReactNode[] = [];
    let ul: React.ReactNode[] = [];
    items.forEach((a, i) => {
      if (a.kind === "li") { ul.push(<li key={i}><Rich p={a.runs} /></li>); return; }
      if (ul.length) { out.push(<ul key={`u${i}`} className="plain-list">{ul}</ul>); ul = []; }
      out.push(<p key={i} className="commentary-p"><Rich p={a.runs} /></p>);
    });
    if (ul.length) out.push(<ul key="u-end" className="plain-list">{ul}</ul>);
    return out;
  };
  if (key === "front/about") return matter("Edition note", <><p className="divhead__desc">{ptSubtitle()}</p>{list(ptAbout())}</>);
  if (key === "back/apparatus") {
    return matter("Apparatus", (
      <>
        <p className="divhead__desc">Corrections to the Muktabodha e-text, conjectures and construals, by instalment. Sigla: {Object.entries(ptSigla()).map(([k, v]) => `${k} = ${v}`).join("; ")}. The text is unfinished: the last instalment has no apparatus yet.</p>
        {ptInstalments().map((x) => {
          const es = ptEntries().filter((e) => e.instalment === x.n && x.id === (ptInstalments().find((y) => y.n === x.n)!.id)).map((e) => e.entry);
          return es.length ? (
            <section key={x.id}>
              <h2 className="h3">Instalment {x.n}</h2>
              <GkEntries entries={es} />
            </section>
          ) : null;
        })}
      </>
    ));
  }
  const u = ptUnit(key);
  if (!u) return null;
  const inst = ptInstalmentOf(key)!;
  const notes = u.notes.map((n, i) => ({ n: i + 1, text: plain(n), items: [{ list: false, runs: n }], wide: plain(n).length > 380 }));
  const c = mk(meta, key, "unit");
  return {
    kind: "segment", meta, key, referenceLabel: u.label, referenceMore: [`Instalment ${inst.id}`, `KSTS p${u.pages.includes("–") ? "p" : ""}. ${u.pages}`, meta.version],
    heading: u.title ? plain(u.title) : undefined,
    division: { id: `i${inst.id}`, eyebrow: `Instalment ${inst.id}`, title: inst.title.replace(/\*/g, "") },
    firstInDivision: inst.keys[0] === key,
    lead: inst.keys[0] === key && inst.intro.length ? { title: `Instalment ${inst.id}`, pages: `KSTS pp. ${inst.pages}`, body: <>{list(inst.intro)}</> } : undefined,
    source: { devanagari: u.devanagari, iast: u.iast, unproofed: true },
    translation: list(u.english),
    notesByParagraph: notes.length ? { 0: notes } : {},
    notes,
    commentary: u.tippani.length
      ? { english: u.tippani.map((t, i) => <p key={i} className="commentary-p"><Rich p={t} /></p>), sanskrit: null, label: "Ṭippaṇī (the KSTS footnote glosses)", note: "A later annotator’s glosses, not Abhinavagupta’s words." }
      : { english: null, sanskrit: null, label: "" },
    apparatus: u.apparatus.length ? { variants: [], parallels: null, notes: [], sigla: null, interp: u.apparatus } : NO_APPARATUS,
    study: { any: false },
    ...c,
  };
}

/* ── Kiraṇatantra with Rāmakaṇṭha's Vṛtti (Visarga translation) ── */

function KtMatterView({ items }: { items: KtItem[] }) {
  const out: React.ReactNode[] = [];
  let ul: React.ReactNode[] = [];
  items.forEach((it, i) => {
    if (it.kind === "li") { ul.push(<li key={i}><Rich p={it.runs} /></li>); return; }
    if (ul.length) { out.push(<ul key={`u${i}`} className="plain-list">{ul}</ul>); ul = []; }
    if (it.kind === "p") { out.push(<p key={i} className="commentary-p"><Rich p={it.runs} /></p>); return; }
    if (it.kind !== "table") return;
    const [head, ...rows] = it.rows;
    out.push(
      <div key={i} className="wbw-wrap">
        <table className="wit-table">
          <thead><tr>{head.map((c, j) => <th key={j}><Rich p={runs(c)} /></th>)}</tr></thead>
          <tbody>{rows.map((r, j) => <tr key={j}>{r.map((c, k) => <td key={k}><Rich p={runs(c)} /></td>)}</tr>)}</tbody>
        </table>
      </div>,
    );
  });
  if (ul.length) out.push(<ul key="u-end" className="plain-list">{ul}</ul>);
  return <>{out}</>;
}

function ktPage(key: string, meta: Meta): PageModel | null {
  const eyebrow = "Kiraṇatantra · Bhaṭṭa Rāmakaṇṭha’s Vṛtti";
  const matter = (title: string, body: React.ReactNode): PageModel => ({ kind: "matter", meta, key, eyebrow, title, citation: matterCite(meta, key, title), body });
  const section = (m: KtMatter) => <section key={m.heading}><h2 className="h3">{m.heading}</h2><KtMatterView items={m.items} /></section>;
  if (key === "front/about") return matter("About this translation", <>{ktFront().map(section)}</>);
  if (key === "back/glossary") return matter("Glossary of key terms", <KtMatterView items={ktGlossary().items} />);
  const u = ktUnit(key);
  if (!u) return null;
  const ch = ktChapterOf(key)!;
  const { source, commentary } = ktSplit(u);
  const notes = u.passages.flatMap((p) => p.notes).map((n, i) => ({ n: i + 1, text: plain(n), items: [{ list: false, runs: n }], wide: plain(n).length > 380 }));
  const variants = ktVariantEntries(u);
  const c = mk(meta, key, "unit");
  return {
    kind: "segment", meta, key, referenceLabel: ktLabel(key), referenceMore: [`Chapter ${ch.n} · ${ch.name}`, "Goodall (1998)", meta.version],
    heading: u.kind === "verses" && u.title ? plain(u.title) : undefined,
    division: { id: `c${ch.n}`, eyebrow: `Chapter ${ch.n}`, title: `${ch.name} · ${ch.english}` },
    firstInDivision: ch.keys[0] === key,
    lead: ch.keys[0] === key && ch.blurb.length ? { title: `Chapter ${ch.n}`, pages: "", body: <>{ch.blurb.map((p, i) => <p key={i} className="commentary-p"><Rich p={p} /></p>)}</> } : undefined,
    source: { devanagari: source.map((p) => p.devanagari), iast: source.map((p) => p.iast), unproofed: true },
    translation: source.flatMap((p, i) => p.english.map((e, j) => <Rich key={`${i}.${j}`} p={e} />)),
    notesByParagraph: notes.length ? { 0: notes } : {},
    notes,
    commentary: commentary.length
      ? {
          english: commentary.map((p, i) => (
            <section key={i} className="nb-pass">
              {p.heading && <h3 className="h3">{p.heading}</h3>}
              {p.english.map((e, j) => <p key={j} className="commentary-p"><Rich p={e} /></p>)}
            </section>
          )),
          sanskrit: commentary.map((p) => `${p.heading ?? "Vṛtti"}\n${p.iast}`),
          devanagari: commentary.map((p) => `${p.heading ?? "Vṛtti"}\n${p.devanagari}`),
          label: "Rāmakaṇṭha’s Vṛtti",
        }
      : { english: null, sanskrit: null, label: "" },
    apparatus: variants.length ? { variants: [], parallels: null, notes: [], sigla: null, interp: variants } : NO_APPARATUS,
    study: { any: false },
    ...c,
  };
}

/* ── Yogasūtra with Vyāsa's Bhāṣya and Vācaspati's Tattvavaiśāradī (Visarga translation) ── */

const YS_ROLE = { bha: "Bhāṣya", ti: "Ṭīkā" } as const;

function YsBlockView({ b }: { b: YsBlock }) {
  return (
    <section className="nb-pass">
      <h3 className="h3">{YS_ROLE[b.role]}</h3>
      {b.en.map((e, i) => <p key={i} className="commentary-p"><Rich p={e} /></p>)}
    </section>
  );
}

function ysPage(key: string, meta: Meta): PageModel | null {
  const eyebrow = "Patañjali · Vyāsa · Vācaspati Miśra · Yogasūtra";
  const matter = (title: string, body: React.ReactNode): PageModel => ({ kind: "matter", meta, key, eyebrow, title, citation: matterCite(meta, key, title), body });
  if (key === "front/about") {
    return matter("About this translation", <>{ysOrientation().map((p, i) => <p key={i} className="commentary-p"><Rich p={p} /></p>)}</>);
  }
  if (key === "front/mangala") {
    const m = ysMangala();
    return matter("The opening benedictions", (
      <>
        {m.intro.map((p, i) => <p key={i} className="commentary-p"><Rich p={p} /></p>)}
        {m.items.map((it, i) => (
          <section key={i}>
            <h2 className="h3"><Rich p={it.heading} /></h2>
            {it.blocks.map((b, j) => (
              <div key={j}>
                <p className="deva" lang="sa">{verseLines(b.devanagari)}</p>
                <p className="iast iast--lg" lang="sa-Latn">{verseLines(b.iast)}</p>
                {b.en.map((e, k) => <p key={k} className="tr tr--long"><Rich p={e} /></p>)}
              </div>
            ))}
            {it.noteIds.map(ysNote).filter((n): n is NonNullable<typeof n> => !!n).map((n) => <p key={n.id} className="tnote tnote--rich"><span className="eye">Note </span>{ysNoteLine(n)}</p>)}
          </section>
        ))}
      </>
    ));
  }
  if (key === "back/notes") {
    const groups: { group: string; ids: typeof ysNotes extends () => infer R ? R : never }[] = [];
    for (const n of ysNotes()) {
      const last = groups[groups.length - 1];
      if (last && last.group === n.group) last.ids.push(n);
      else groups.push({ group: n.group, ids: [n] });
    }
    const missing = ysMissingNotes();
    return matter("Variant readings and edition notes", (
      <>
        {ysNotesIntro().map((p, i) => <p key={i} className="commentary-p"><Rich p={p} /></p>)}
        {missing.length > 0 && <p className="commentary-p"><strong>Not yet written.</strong> The editors’ draft marks {missing.length} points (such as V{missing[0]}) whose notes are not yet in the document; they appear here once the editors supply them.</p>}
        {groups.map((g, i) => (
          <section key={i}>
            <h2 className="h3">{g.group}</h2>
            <ul className="plain-list">{g.ids.map((n) => <li key={n.id} id={`V${n.id}`}>{ysNoteLine(n)}</li>)}</ul>
          </section>
        ))}
      </>
    ));
  }
  const u = ysUnit(key);
  if (!u) return null;
  const pada = YS_PADAS[u.pada - 1];
  const sec = ysSectionOf(key)!;
  const all: YsBlock[] = [...u.before, ...u.blocks, ...u.more.flatMap((m) => m.blocks)];
  const remarks = ysUnitRemarks(u);
  const c = mk(meta, key, "sūtra");
  return {
    kind: "segment", meta, key, referenceLabel: `Sūtra ${key}`, referenceMore: [pada.name, "Bālarāmodāsīna (1911)", meta.version],
    division: { id: sec.id, eyebrow: `${pada.name} · ${pada.english}`, title: sec.title.replace(/^Yogasūtras? /, "") },
    firstInDivision: sec.keys[0] === key,
    lead: u.lead && u.lead.intro.length ? { title: u.lead.title, pages: "", body: <>{u.lead.intro.map((p, i) => <p key={i}><Rich p={p} /></p>)}</> } : undefined,
    source: { devanagari: [u.sutra.devanagari], iast: [u.sutra.iast], unproofed: true },
    translation: [<Rich key={0} p={u.sutra.en} />],
    notesByParagraph: {},
    notes: [],
    commentary: all.length || u.more.length
      ? {
          english: [
            ...u.before.map((b, i) => <YsBlockView key={`b${i}`} b={b} />),
            ...u.blocks.map((b, i) => <YsBlockView key={i} b={b} />),
            ...u.more.map((m, i) => (
              <div key={`m${i}`}>
                <h3 className="h3">{m.title}</h3>
                {m.intro.map((p, j) => <p key={j} className="commentary-p"><Rich p={p} /></p>)}
                {m.blocks.map((b, j) => <YsBlockView key={j} b={b} />)}
              </div>
            )),
          ],
          sanskrit: all.map((b) => `${YS_ROLE[b.role]}\n${b.iast}`),
          devanagari: all.map((b) => `${YS_ROLE[b.role]}\n${b.devanagari}`),
          label: "Vyāsa’s Bhāṣya and Vācaspati’s Tattvavaiśāradī",
        }
      : { english: null, sanskrit: null, label: "" },
    apparatus: remarks.length ? { variants: [], parallels: null, notes: remarks, sigla: null } : NO_APPARATUS,
    study: { any: false },
    ...c,
  };
}

/* ── Mālinīvijayavārttika, Kāṇḍa I (Visarga Edition) ─────────────────── */

const mvvNotes = (items: NoteItem[]): MarginNote[] =>
  items.map((it, i) => ({ n: i + 1, text: plain(it.runs), items: [{ list: false, runs: it.runs }], wide: plain(it.runs).length > 380 }));

function mvvPage(key: string, meta: Meta): PageModel | null {
  const eyebrow = "Abhinavagupta · Mālinīvijayavārttika";
  const matter = (title: string, body: React.ReactNode): PageModel => ({ kind: "matter", meta, key, eyebrow, title, citation: matterCite(meta, key, title), body });
  if (key === "front/about") {
    const hub = mvvHub();
    const conv = hub.witnesses.conventions.filter((c) => !/YAML|visarga:/.test(plain(c.runs)));
    return matter("About this edition", (
      <>
        {hub.intro.map((p, i) => <p key={i} className="commentary-p"><Rich p={p} /></p>)}
        <h2 className="h3">Witnesses and sigla</h2>
        {hub.witnesses.intro && <p className="commentary-p"><Rich p={hub.witnesses.intro} /></p>}
        <table className="wit-table">
          <thead><tr>{hub.witnesses.rows[0].map((h, j) => <th key={j}>{h}</th>)}</tr></thead>
          <tbody>{hub.witnesses.rows.slice(1).map((r, j) => <tr key={j}>{r.map((c, k) => <td key={k}><Rich p={runs(c)} /></td>)}</tr>)}</tbody>
        </table>
        <h2 className="h3">Conventions</h2>
        <ul className="plain-list">{conv.map((c, i) => <li key={i}><Rich p={c.runs} /></li>)}</ul>
        <p className="commentary-p">Each verse is set out as Devanāgarī, IAST, translation, then notes. Wherever a reading or construal is uncertain, an apparatus follows: every Sanskrit reading with its sigla, and every English rendering on record (the one used here, alternatives, and withdrawn ones). Each question is marked open or settled. The corrections to the e-text that need no editorial decision are listed on their own page, for both kāṇḍas. The translation is a first-pass draft for editorial revision.</p>
      </>
    ));
  }
  if (key === "back/colophon" || key === "back/colophon-ii") {
    const k = key === "back/colophon" ? 1 : 2;
    return matter(`Colophon of Kāṇḍa ${k === 1 ? "I" : "II"}`, <VnUnitBlock u={mvvColophon(k)} />);
  }
  if (key === "back/corrections") {
    const corr = mvvCorrections();
    return matter("Corrections to the e-text", (
      <>
        {corr.intro && <p className="divhead__desc"><Rich p={corr.intro} /></p>}
        <ul className="plain-list" lang="sa-Latn">
          {corr.items.map((c, i) => <li key={i}><span className="sigla">{c.segment.replace("mvv.", "")}</span> <em>{c.from}</em> → <em>{c.to}</em>{c.note ? <span className="meta"> · {c.note}</span> : null}</li>)}
        </ul>
      </>
    ));
  }
  if (key === "back/questions") {
    const q = mvvQuestions();
    return matter("Open questions", (
      <>
        {q.intro && <p className="divhead__desc"><Rich p={q.intro} /></p>}
        {q.groups.map((g) => (
          <section key={g.title}>
            <h2 className="h3">{g.title}</h2>
            <ul className="plain-list">{g.items.map((it, i) => <li key={i}><Rich p={it.runs} /></li>)}</ul>
          </section>
        ))}
      </>
    ));
  }
  if (key === "back/glossary") {
    const g = mvvGlossary();
    return matter("Glossary of key terms", (
      <>
        {g.intro && <p className="divhead__desc"><Rich p={g.intro} /></p>}
        <table className="wit-table">
          <thead><tr><th>Term</th><th>Sense</th><th>Comment</th><th>Occurs at</th></tr></thead>
          <tbody>{g.rows.map((r, i) => <tr key={i}><td lang="sa-Latn"><Rich p={r.term} /></td><td><Rich p={r.sense} /></td><td><Rich p={r.comment} /></td><td>{r.occurs}</td></tr>)}</tbody>
        </table>
      </>
    ));
  }
  if (key === "back/index") {
    const x = mvvIndex();
    return matter("Index of works and authors cited", (
      <>
        {x.intro && <p className="divhead__desc"><Rich p={x.intro} /></p>}
        {x.groups.map((g) => (
          <section key={g.title}>
            <h2 className="h3">{g.title}</h2>
            <ul className="plain-list">{g.items.map((it, i) => <li key={i}><Rich p={it.runs} /></li>)}</ul>
          </section>
        ))}
      </>
    ));
  }
  const v = mvvVerse(key);
  if (!v) return null;
  const { kanda, range, topic } = mvvDivisionParts(v.division);
  const notes = mvvNotes(v.notes);
  const c = mk(meta, key, "verse");
  return {
    kind: "segment", meta, key, referenceLabel: `Verse ${v.key}`, referenceMore: [v.section.title, "KSTS 32 (1921)", meta.version],
    division: { id: `s${mvvSections().findIndex((x) => x.kanda === v.kanda && x.title === v.section.title) + 1}`, eyebrow: `${kanda} · ${range} · ${topic}`, title: v.section.title },
    firstInDivision: v.n === v.section.verses[0].n,
    source: { devanagari: [v.devanagari], iast: [v.iast], unproofed: true },
    translation: [<Rich key="t" p={v.english} />],
    notesByParagraph: notes.length ? { 0: notes } : {},
    notes,
    commentary: { english: null, sanskrit: null, label: "" },
    apparatus: v.apparatus.length ? { variants: [], parallels: null, notes: [], sigla: mvvSiglaLine(), entries: v.apparatus } : NO_APPARATUS,
    study: { any: false },
    ...c,
  };
}

export function getPage(slug: string, key: string): PageModel | null {
  const meta = metaOf(slug);
  if (!meta || !pageKeys(slug).includes(key)) return null;
  if (slug === HEART) return heartPage(key, meta);
  if (slug === RASA) return rasaPage(key, meta);
  if (slug === MM) return mmPage(key, meta);
  if (slug === SD) return sdPage(key, meta);
  if (slug === VN) return vnPage(key, meta);
  if (slug === MVV) return mvvPage(key, meta);
  if (slug === GK) return gkPage(key, meta);
  if (slug === YS) return ysPage(key, meta);
  if (slug === PT) return ptPage(key, meta);
  if (slug === KT) return ktPage(key, meta);
  if (isSiddhi(slug)) return siddhiPage(slug, key, meta);
  if (slug === NB) return nbPage(key, meta);
  if (slug === NS) return nsPage(key, meta);
  if (slug === VK) return vkPage(key, meta);
  return snPage(key, meta);
}
