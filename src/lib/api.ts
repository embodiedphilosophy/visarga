/**
 * The public read-only API. It returns what is open to everyone: Sanskrit, translation, commentary and
 * variant readings, with their licences. The members' layer (editorial reading, word by word) is never
 * included, so an agent sees exactly what an anonymous reader sees.
 */
import { PUBLISHED, allTexts, collections, textBySlug, statusOf, type TextRow } from "./corpus";
import { HEART, closingVerses, glossary, opening, sanskritSource, sutra, sutras, variantsOf, type SutraView } from "./heart";
import { abChapter, abHeading, abIsKey, abSection, abSections, AB_CHAPTER_TITLES, AB_SOURCE } from "./abhinava";
import { RASA, RASA_SOURCE, RASA_TITLE, rasaCitation, rasaFront, rasaPart, rasaSection, rasaSections, rasaUnverified } from "./rasa";
import { MM, MM_LICENCE, MM_TITLE, mmAbout, mmClosing, mmConcordance, mmOpening, mmParimala, mmRootIntro, mmUnitLabel, mmVerse, mmVerses } from "./mahartha";
import type { MmUnit } from "../import/mahartha";
import { nnAbout, nnClosing, nnOpening, nnVerses } from "./nirnaya";
import type { NnExtra, NnUnit } from "../import/nirnaya";
import { SN, SN_LICENCE, snCitation, snColophon, snEnd, snEpilogue, snFront, snIntro, snKarika, snKarikas, snMangala, snSegmentKeys, text as snText, verseLines as snVerse } from "./spanda";
import { canonicalKey, legacyKey, pageKeys } from "./keys";
import { SD, SD_LICENCE, SD_PAGES, SD_TITLE, sdAbout, sdClosing, sdOpeningUnits, sdPara, sdParas, sdRoot, sdSections } from "./samdoha";
import type { NoteItem, SdUnit } from "../import/samdoha";
import { VN, VN_LICENCE, VN_TITLE, vnAbout, vnApparatus, vnConclusion, vnCorrections, vnGroupOf, vnOpening, vnSigla, vnSutra, vnSutras } from "./vatulanatha";
import type { VnApparatus, VnUnit } from "../import/vatulanatha";
import { SITE, absolute } from "./site";
import { isVerse, plain, runs, type Block } from "../import/manuscript";

export const LICENCES = {
  translation: { name: "CC BY-SA 4.0", url: "https://creativecommons.org/licenses/by-sa/4.0/", credit: "The Visarga editors" },
  sanskrit: () => {
    const s = sanskritSource();
    return {
      name: s.licence,
      url: s.licenceUrl,
      source: "Muktabodha Digital Library e-text M00350 (revision 0, 26 June 2016), from the Kashmir Series of Texts and Studies vol. 3, ed. J. C. Chatterji (Srinagar, 1911)",
      commercialUse: "Not cleared. Do not use the Sanskrit in anything sold without permission from the Muktabodha Indological Research Institute.",
      devanagari: "Generated from the e-text's transliteration and not yet proofed.",
    };
  },
};

import { itemsDoc, second, secondSutra } from "./heart2";
import { SIDDHI, SIDDHI_LICENCE, isSiddhi, siddhiAbout, siddhiHeading, siddhiItem, siddhiItems, siddhiText, siddhiTitle } from "./siddhi";
import type { SMatter, SPassage, SVerse, SiddhiSlug } from "../import/siddhi";
import { VK, VK_LICENCE, VK_PARTS, VK_TITLE, vkAboutOf, vkColophon, vkMatterKanda, vkVerseByKey, vkVerses } from "./vakyapadiya";
import type { VkItem } from "../import/vakyapadiya";
import { KT, KT_LICENCE, KT_TITLE, ktChapterOf, ktFront, ktGlossary, ktLabel, ktSplit, ktUnit, ktUnits, ktVariantEntries } from "./kiranatantra";
import type { KtItem } from "../import/kiranatantra";
import { PT, PT_LICENCE, PT_TITLE, ptAbout, ptEntries, ptInstalmentOf, ptInstalments, ptSigla, ptSubtitle, ptUnit, ptUnits } from "./paratrimsikavivarana";
import { YS, YS_LICENCE, YS_TITLE, ysMangala, ysNote, ysNotes, ysNotesIntro, ysMissingNotes, ysOrientation, ysUnit, ysUnits, ysSectionOf } from "./yogasutra";
import type { YsBlock } from "../import/yogasutra";
import { GK, GK_LICENCE, GK_TITLE, gkAbout, gkDecisions, gkInstalments, gkIsMu, gkLabel, gkUnit, gkUnits } from "./gaudapadiya";
import { MVV, MVV_LICENCE, MVV_TITLE, mvvColophon, mvvCorrections, mvvGlossary, mvvHub, mvvIndex, mvvPartOf, mvvQuestions, mvvSigla, mvvVerse, mvvVerses } from "./malinivijayavarttika";
import { NS, NS_LICENCE, NS_SIGLA, NS_TITLE, adhyayaOf, nsAbout, nsAllPassages, nsInstalments, nsRemarks, nsSutra, nsSutras } from "./nyayasutra";
import type { NsPassage } from "../import/nyayasutra";
import { NB, NB_LICENCE, NB_SIGLA, NB_TITLE, chapterOf, nbAbout, nbClosing, nbOpening, nbSutra, nbSutras, parseVariants } from "./nyayabindu";
import type { NbPassage, NbUnit } from "../import/nyayabindu";
const paras = (bs: Block[]) => bs.map((b) => (isVerse(b) ? b.verse.map(plain).join("\n") : plain(b)));

export function textSummary(t: TextRow) {
  const col = collections().find((c) => c.number === t.collectionNumber)!;
  const live = !!PUBLISHED[t.slug];
  return {
    slug: t.slug,
    title: t.englishTitle ?? t.titleIast,
    titleIast: t.titleIast,
    titleDevanagari: t.devanagariTitle,
    author: t.author,
    date: t.dateText,
    place: t.place,
    collection: { number: col.number, slug: col.slug, title: col.title },
    status: statusOf(t)?.label ?? null,
    version: PUBLISHED[t.slug] ?? null,
    hasContent: live,
    description: t.description,
    url: absolute(`/t/${t.slug}`),
    api: absolute(`/api/v1/texts/${t.slug}`),
  };
}

export const listTexts = () => allTexts().map(textSummary);

const RASA_LICENCES = () => ({
  translation: LICENCES.translation,
  sanskrit: { source: RASA_SOURCE, note: "Sanskrit as printed in that edition; rights in the edition have not yet been confirmed. Devanāgarī is generated from the transliteration and not yet proofed." },
});

const AB_TITLE = "Nāṭyaśāstra with the Abhinavabhāratī";
const abPara = (p: Parameters<typeof plain>[0]) => plain(p);
const abItemDoc = (x: { label: string; pages: string | null; devanagari: string[]; iast: string[]; en: Parameters<typeof plain>[0][]; notes: Parameters<typeof plain>[0][] }) => ({ label: x.label, pages: x.pages, devanagari: x.devanagari, iast: x.iast, translation: x.en.map(abPara), notes: x.notes.map(abPara) });

function abDoc(key: string) {
  if (key === "front/note") {
    const c = abChapter(1)!;
    return { text: RASA, segment: key, version: SITE.version, title: `${AB_TITLE} · A note on the translation`, items: c.about.map((a) => ({ list: a.kind === "li", text: abPara(a.runs) })), licences: RASA_LICENCES() };
  }
  const sec = abSection(key);
  if (!sec) return null;
  const h = abHeading(sec);
  const keys = abSections().map((x) => x.key);
  const i = keys.indexOf(key);
  return {
    text: RASA, segment: key, chapter: sec.chapter, chapterTitle: AB_CHAPTER_TITLES[sec.chapter]?.title, title: h.title, reference: h.reference,
    version: SITE.version, status: "working draft", printedPages: sec.pages ? `GOS vol. 1, ${sec.pages}` : null,
    url: absolute(`/t/${RASA}/${key}`),
    citation: `The Visarga editors, trans., ${AB_TITLE}, ${SITE.version}, chapter ${sec.chapter}, ${h.reference}. Visarga, ${SITE.year}. ${absolute(`/t/${RASA}/${key}`)}`,
    introduction: sec.intro.map(abPara),
    bharata: sec.bharata.map((b) => ({ label: b.label, devanagari: b.devanagari, iast: b.iast, translation: b.en.map(abPara), notes: b.notes.map(abPara) })),
    commentary: { by: "Abhinavagupta’s Abhinavabhāratī", pages: sec.commentaryPages, paragraphs: sec.items.map(abItemDoc) },
    sanskrit: { source: AB_SOURCE, devanagariStatus: "unproofed" },
    licences: RASA_LICENCES(),
    navigation: {
      previous: absolute(`/api/v1/texts/${RASA}/segments/${i === 0 ? "front/introduction" : keys[i - 1]}`),
      next: absolute(`/api/v1/texts/${RASA}/segments/${i < keys.length - 1 ? keys[i + 1] : "1"}`),
    },
  };
}

function abMarkdown(key: string): string | null {
  const d = abDoc(key) as Record<string, any> | null;
  if (!d) return null;
  if (key === "front/note") return `# ${d.title}\n\n${d.items.map((i: { list: boolean; text: string }) => (i.list ? `- ${i.text}` : i.text)).join("\n\n")}\n`;
  const item = (x: { label: string; pages: string | null; devanagari: string[]; iast: string[]; translation: string[]; notes: string[] }) => [`### ${x.label}${x.pages ? ` · ${x.pages}` : ""}`, "", ...x.devanagari.flatMap((l) => [l, ""]), ...x.iast.flatMap((l) => [l, ""]), ...x.translation.flatMap((l) => [l, ""]), ...x.notes.flatMap((n) => [`Note. ${n}`, ""])];
  return [
    `# ${AB_TITLE} · Chapter ${d.chapter}: ${d.reference}. ${d.title}`, "",
    ...d.introduction.flatMap((p: string) => [p, ""]),
    ...d.bharata.flatMap((b: any) => [`## ${b.label}`, "", ...b.devanagari.flatMap((l: string) => [l, ""]), ...b.iast.flatMap((l: string) => [l, ""]), ...b.translation.flatMap((l: string) => [l, ""]), ...b.notes.flatMap((n: string) => [`Note. ${n}`, ""])]),
    ...(d.commentary.paragraphs.length ? ["## Abhinavabhāratī", "", ...d.commentary.paragraphs.flatMap(item)] : []),
    "## Cite", "", d.citation, "", `Translation: ${LICENCES.translation.credit}, ${LICENCES.translation.name}. Sanskrit: ${AB_SOURCE}.`, "",
  ].join("\n");
}

export function rasaSegmentList() {
  return [
    { key: "front/note", title: "A note on the translation", url: absolute(`/t/${RASA}/front/note`), api: absolute(`/api/v1/texts/${RASA}/segments/front/note`) },
    ...abSections().map((x) => ({ key: x.key, title: x.title, chapter: x.chapter, pages: x.pages, url: absolute(`/t/${RASA}/${x.key}`), api: absolute(`/api/v1/texts/${RASA}/segments/${x.key}`) })),
    { key: "front/introduction", title: "Note and introduction", url: absolute(`/t/${RASA}/front/introduction`), api: absolute(`/api/v1/texts/${RASA}/segments/front/introduction`) },
    ...rasaSections().map((x) => ({
      key: String(x.n), title: x.title, part: x.part, pages: x.pages,
      url: absolute(`/t/${RASA}/${x.n}`), api: absolute(`/api/v1/texts/${RASA}/segments/${x.n}`),
    })),
  ];
}

export function rasaDoc(segment: string) {
  if (segment === "front/note" || abIsKey(segment)) return abDoc(segment);
  if (segment === "introduction") {
    return {
      text: RASA, segment, version: SITE.version, title: RASA_TITLE, url: absolute(`/t/${RASA}/front/introduction`),
      sections: rasaFront().map((f) => ({ heading: f.heading, paragraphs: f.paragraphs })),
      licences: RASA_LICENCES(),
    };
  }
  const n = Number(segment);
  const x = Number.isInteger(n) ? rasaSection(n) : undefined;
  if (!x) return null;
  const part = rasaPart(x.part);
  return {
    text: RASA, segment: String(x.n), number: x.n, title: x.title, version: SITE.version, status: "working draft",
    part: { number: part.n, title: part.title, pages: part.pages },
    printedPages: x.pages,
    url: absolute(`/t/${RASA}/${x.n}`),
    citation: rasaCitation(x.n),
    sanskrit: { devanagari: x.devanagari, devanagariStatus: rasaUnverified().includes(x.n) ? "unchecked against transliteration" : "unproofed", iast: x.iast },
    translation: x.translation,
    translatorNotes: x.notes,
    partIntroduction: part.sections[0] === x.n ? { description: part.description, bharata: part.bharata } : null,
    licences: RASA_LICENCES(),
    navigation: {
      previous: absolute(`/api/v1/texts/${RASA}/segments/${x.n === 1 ? abSections()[abSections().length - 1].key : x.n - 1}`),
      next: x.n < 60 ? absolute(`/api/v1/texts/${RASA}/segments/${x.n + 1}`) : null,
    },
  };
}

export function rasaMarkdown(segment: string): string | null {
  if (segment === "front/note" || abIsKey(segment)) return abMarkdown(segment);
  const d = rasaDoc(segment) as Record<string, any> | null;
  if (!d) return null;
  if ("sections" in d && d.sections) {
    return [`# ${RASA_TITLE} · Note and introduction`, "", ...d.sections.flatMap((f: { heading: string; paragraphs: string[] }) => [f.heading ? `## ${f.heading}` : "", ...f.paragraphs.flatMap((p: string) => [p, ""])]), ""].join("\n");
  }
  return [
    `# ${RASA_TITLE} · §${d.number}. ${d.title}`, "",
    `**Part ${d.part.number}: ${d.part.title}** (${d.printedPages})`, "",
    "## Sanskrit", "", ...d.sanskrit.devanagari.flatMap((l: string) => [l, ""]), ...d.sanskrit.iast.flatMap((l: string) => [l, ""]),
    "## Translation", "", ...d.translation.flatMap((p: string) => [p, ""]),
    ...(d.translatorNotes.length ? ["## Translator's notes", "", ...d.translatorNotes.flatMap((p: string) => [p, ""])] : []),
    "## Cite", "", d.citation, "",
    `Translation: ${LICENCES.translation.credit}, ${LICENCES.translation.name}. Sanskrit: ${RASA_SOURCE}.`, "",
  ].join("\n");
}

const mmUnitDoc = (u: MmUnit) => ({ label: mmUnitLabel(u), number: u.n, kind: u.kind, title: u.title, devanagari: u.text.devanagari, iast: u.text.iast, translation: plain(u.translation), notes: u.notes.map(plain) });

export function mmSegmentList() {
  const title: Record<string, string> = { "front/about": "About this translation", "front/opening": "The Parimala begins", "back/closing": "The coming-down of the tantra, and colophon" };
  return pageKeys(MM).map((key) => {
    const v = /^\d+$/.test(key) ? mmVerse(Number(key)) : null;
    return { key, title: v ? `Verse ${v.n}` : title[key] ?? key, url: absolute(`/t/${MM}/${key}`), api: absolute(`/api/v1/texts/${MM}/segments/${key}`) };
  });
}

export function mmDoc(segment: string) {
  segment = canonicalKey(MM, segment) ?? segment;
  const l = MM_LICENCE();
  const base = { text: MM, segment, version: SITE.version, status: "working draft", url: absolute(`/t/${MM}/${segment}`), licences: { translation: LICENCES.translation, sanskrit: { source: l.source, name: l.licence, url: l.licenceUrl, commercialUse: l.commercialUse } } };
  if (segment === "front/about") return { ...base, items: mmAbout().map((a) => (a.kind === "table" ? { table: a.rows } : { list: a.kind === "li", text: plain(a.runs) })), concordance: { introduction: mmConcordance().intro.map(plain), rows: mmConcordance().rows }, rootText: mmRootIntro().map(plain) };
  if (segment === "front/opening") return { ...base, introduction: mmOpening().intro.map(plain), units: mmOpening().units.map(mmUnitDoc) };
  if (segment === "back/closing") return { ...base, introduction: mmClosing().intro.map(plain), units: mmClosing().units.map(mmUnitDoc) };
  const n = Number(segment);
  const v = Number.isInteger(n) && /^\d+$/.test(segment) ? mmVerse(n) : undefined;
  if (!v) return null;
  return {
    ...base, number: v.n,
    citation: `The Visarga editors, trans., ${MM_TITLE}, ${SITE.version}, verse ${v.n}. Visarga, ${SITE.year}. ${absolute(`/t/${MM}/${v.n}`)}`,
    kstsGatha: v.gatha, kstsPages: v.pages,
    prakrit: v.prakrit ? { devanagari: v.prakrit.devanagari, iast: v.prakrit.iast } : null, prakritNote: v.prakritNote,
    sanskrit: { devanagari: v.sanskrit.devanagari, iast: v.sanskrit.iast }, translation: plain(v.translation), notes: v.notes.map(plain),
    parimala: mmParimala(v.n).units.map(mmUnitDoc),
    navigation: { previous: absolute(`/api/v1/texts/${MM}/segments/${v.n === 1 ? "front/opening" : v.n - 1}`), next: absolute(`/api/v1/texts/${MM}/segments/${v.n < 71 ? v.n + 1 : "back/closing"}`) },
  };
}

export function mmMarkdown(segment: string): string | null {
  segment = canonicalKey(MM, segment) ?? segment;
  const d = mmDoc(segment) as Record<string, any> | null;
  if (!d) return null;
  const unit = (u: { label: string; devanagari: string; iast: string; translation: string; notes: string[] }) => [`### ${u.label}`, "", u.devanagari, "", u.iast, "", u.translation, "", ...u.notes.flatMap((n) => [`Note. ${n}`, ""])];
  if (/^\d+$/.test(segment)) {
    return [
      `# ${MM_TITLE} · Verse ${d.number}`, "",
      ...(d.prakrit ? ["## KSTS Prakrit", "", d.prakrit.devanagari, "", d.prakrit.iast, ""] : d.prakritNote ? [`*${d.prakritNote}*`, ""] : []),
      "## Sanskrit", "", d.sanskrit.devanagari, "", d.sanskrit.iast, "", "## Translation", "", d.translation, "",
      ...d.notes.flatMap((n: string) => [`Note. ${n}`, ""]),
      "## Parimala", "", ...d.parimala.flatMap(unit),
      "## Cite", "", d.citation, "", `Translation: ${LICENCES.translation.credit}, ${LICENCES.translation.name}. Sanskrit: ${d.licences.sanskrit.source}. ${d.licences.sanskrit.name}; not cleared for commercial use.`, "",
    ].join("\n");
  }
  if (segment === "front/about") return `# ${MM_TITLE} · About this translation\n\n${d.items.filter((i: { text?: string }) => i.text).map((i: { list: boolean; text: string }) => (i.list ? `- ${i.text}` : i.text)).join("\n\n")}\n`;
  return `# ${MM_TITLE} · ${segment === "front/opening" ? "The Parimala begins" : "The coming-down of the tantra, and colophon"}\n\n${(d.units as Parameters<typeof unit>[0][]).flatMap(unit).join("\n")}\n`;
}

const sdNotes = (n: NoteItem[][]) => n.map((items) => items.map((i) => ({ list: i.list, text: plain(i.runs) })));
const sdUnitDoc = (u: SdUnit) => ({ label: u.label, pages: u.pages, title: u.title, devanagari: u.devanagari, iast: u.iast, translation: u.translation.map(plain), notes: sdNotes(u.notes) });

export function sdSegmentList() {
  return pageKeys(SD).map((key) => {
    const u = /^\d+$/.test(key) ? sdPara(Number(key)) : null;
    const title = u ? `Paragraph ${u.n}${u.title ? ` · ${u.title}` : ""}` : { "front/about": "About this translation", "front/root": "The root text", "front/opening": "Opening verses", "back/closing": "Closing verses and colophon" }[key as string] ?? key;
    return { key, title, url: absolute(`/t/${SD}/${key}`), api: absolute(`/api/v1/texts/${SD}/segments/${key}`) };
  });
}

export function sdDoc(key: string) {
  const l = SD_LICENCE();
  const base = { text: SD, segment: key, version: SITE.version, status: "working draft", url: absolute(`/t/${SD}/${key}`), licences: { translation: LICENCES.translation, sanskrit: { source: l.source, name: l.licence, url: l.licenceUrl, commercialUse: l.commercialUse } } };
  if (key === "front/about") return { ...base, items: sdAbout().map((a) => ({ list: a.kind === "li", text: plain(a.runs) })) };
  if (key === "front/root") { const r = sdRoot(); return { ...base, devanagari: r.devanagari, iast: r.iast, translation: plain(r.translation), notes: sdNotes(r.notes) }; }
  if (key === "front/opening") return { ...base, section: { n: 1, title: sdSections()[0].title }, introduction: sdSections()[0].intro.map(plain), units: sdOpeningUnits().map(sdUnitDoc) };
  if (key === "back/closing") return { ...base, introduction: sdClosing().intro.map(plain), units: sdClosing().units.map(sdUnitDoc) };
  const u = /^\d+$/.test(key) ? sdPara(Number(key)) : undefined;
  if (!u) return null;
  const un = u.n!;
  return {
    ...base, number: un, citation: `The Visarga editors, trans., ${SD_TITLE}, ${SITE.version}, paragraph ${un}. Visarga, ${SITE.year}. ${absolute(`/t/${SD}/${un}`)}`,
    section: { n: u.section.n, title: u.section.title, pages: u.section.pages, introduction: u.section.intro.map(plain) },
    title: u.title, printedPages: SD_PAGES(u.pages), sanskrit: { devanagari: u.devanagari, iast: u.iast }, translation: u.translation.map(plain), notes: sdNotes(u.notes),
    navigation: { previous: absolute(`/api/v1/texts/${SD}/segments/${un === 1 ? "front/opening" : un - 1}`), next: un < sdParas().length ? absolute(`/api/v1/texts/${SD}/segments/${un + 1}`) : absolute(`/api/v1/texts/${SD}/segments/back/closing`) },
  };
}

export function sdMarkdown(key: string): string | null {
  const d = sdDoc(key) as Record<string, any> | null;
  if (!d) return null;
  if (/^\d+$/.test(key)) {
    return [`# ${SD_TITLE} · Paragraph ${d.number}${d.title ? `: ${d.title}` : ""}`, "", `**§${d.section.n} ${d.section.title}** (${d.printedPages})`, "", d.sanskrit.devanagari, "", d.sanskrit.iast, "", ...d.translation.flatMap((t: string) => [t, ""]), ...d.notes.flatMap((n: { list: boolean; text: string }[]) => ["", ...n.map((i) => (i.list ? `- ${i.text}` : i.text))]), "", "## Cite", "", d.citation, "", `Translation: ${LICENCES.translation.credit}, ${LICENCES.translation.name}. Sanskrit: ${d.licences.sanskrit.source}. ${d.licences.sanskrit.name}; not cleared for commercial use.`, ""].join("\n");
  }
  if (key === "front/about") return `# ${SD_TITLE} · About this translation\n\n${d.items.map((i: { list: boolean; text: string }) => (i.list ? `- ${i.text}` : i.text)).join("\n\n")}\n`;
  if (key === "front/root") return `# ${SD_TITLE} · The root text\n\n${d.devanagari}\n\n${d.iast}\n\n${d.translation}\n`;
  const units: Record<string, any>[] = d.units;
  return `# ${SD_TITLE} · ${key === "front/opening" ? "Opening verses" : "Closing verses and colophon"}\n\n${units.map((u) => `## ${u.label}\n\n${u.devanagari}\n\n${u.iast}\n\n${u.translation.join("\n\n")}`).join("\n\n")}\n`;
}

const vnUnitDoc = (u: VnUnit) => ({ devanagari: u.devanagari, iast: u.iast, translation: plain(u.english) });
const vnNoteDoc = (n: { runs: NoteItem["runs"] }[]) => n.map((x) => plain(x.runs));

export function vnSegmentList() {
  const title: Record<string, string> = { "front/about": "About this edition", "front/opening": "Opening verses and introduction", "back/colophon": "Conclusion and colophons" };
  return pageKeys(VN).map((key) => {
    const s = /^\d+$/.test(key) ? vnSutra(Number(key)) : null;
    return { key, title: s ? `Sūtra ${s.n} · ${s.title}` : title[key] ?? key, url: absolute(`/t/${VN}/${key}`), api: absolute(`/api/v1/texts/${VN}/segments/${key}`) };
  });
}

export function vnDoc(key: string) {
  const l = VN_LICENCE();
  const base = { text: VN, segment: key, version: SITE.version, status: "working draft", url: absolute(`/t/${VN}/${key}`), licences: { translation: LICENCES.translation, sanskrit: { source: l.source, name: l.licence, url: l.licenceUrl, commercialUse: l.commercialUse } } };
  if (key === "front/about") return { ...base, items: vnAbout().map((a) => (a.kind === "p" ? { text: plain(a.runs) } : { table: a.rows })), sigla: vnSigla().map(([siglum, witness]) => ({ siglum, witness })), corrections: vnCorrections().items };
  if (key === "front/opening") { const o = vnOpening(); return { ...base, introductionNote: plain(o.intro), units: o.units.map(vnUnitDoc), introduction: vnUnitDoc(o.introduction), notes: vnNoteDoc(o.notes), apparatus: o.apparatus }; }
  if (key === "back/colophon") { const c = vnConclusion(); return { ...base, introductionNote: plain(c.intro), units: c.units.map(vnUnitDoc), notes: vnNoteDoc(c.notes) }; }
  const s = /^\d+$/.test(key) ? vnSutra(Number(key)) : undefined;
  if (!s) return null;
  return {
    ...base, number: s.n, title: s.title, group: vnGroupOf(s.n).title,
    citation: `The Visarga editors, trans., ${VN_TITLE}, ${SITE.version}, sūtra ${s.n}. Visarga, ${SITE.year}. ${absolute(`/t/${VN}/${s.n}`)}`,
    sanskrit: { devanagari: s.sutra.devanagari, iast: s.sutra.iast }, translation: plain(s.sutra.english),
    leadIn: s.lead ? vnUnitDoc(s.lead) : null, vrtti: s.vrtti.map(vnUnitDoc), notes: vnNoteDoc(s.notes),
    apparatus: s.apparatus,
    navigation: { previous: absolute(`/api/v1/texts/${VN}/segments/${s.n === 1 ? "front/opening" : s.n - 1}`), next: absolute(`/api/v1/texts/${VN}/segments/${s.n < 13 ? s.n + 1 : "back/colophon"}`) },
  };
}

export function vnMarkdown(key: string): string | null {
  const d = vnDoc(key) as Record<string, any> | null;
  if (!d) return null;
  const unit = (u: { devanagari: string; iast: string; translation: string }) => [u.devanagari, "", u.iast, "", u.translation, ""];
  if (/^\d+$/.test(key)) {
    const app = (d.apparatus as ReturnType<typeof vnApparatus>).flatMap((a) => [`### ${a.id} · ${a.kind}, ${a.status}`, "", `Lemma: ${a.lemma}`, "", ...a.readings.map((r) => `- ${r.text} [${r.sigla.join(", ")}]${r.adopted ? " (adopted)" : ""}`), ...a.renderings.map((r) => `- ${r.status}: “${r.en}”${r.credit ? ` (${r.credit})` : ""}`), ""]);
    return [
      `# ${VN_TITLE} · Sūtra ${d.number}: ${d.title}`, "", ...(d.leadIn ? ["## Lead-in", "", ...unit(d.leadIn)] : []),
      "## Sūtra", "", d.sanskrit.devanagari, "", d.sanskrit.iast, "", d.translation, "",
      "## Vṛtti", "", ...d.vrtti.flatMap(unit),
      ...(d.notes.length ? ["## Notes", "", ...d.notes.map((n: string) => `- ${n}`), ""] : []),
      ...(app.length ? ["## Apparatus", "", ...app] : []),
      "## Cite", "", d.citation, "", `Translation: ${LICENCES.translation.credit}, ${LICENCES.translation.name}. Sanskrit: ${d.licences.sanskrit.source}. ${d.licences.sanskrit.name}; not cleared for commercial use.`, "",
    ].join("\n");
  }
  if (key === "front/about") return `# ${VN_TITLE} · About this edition\n\n${d.items.filter((i: { text?: string }) => i.text).map((i: { text: string }) => i.text).join("\n\n")}\n`;
  const units: { devanagari: string; iast: string; translation: string }[] = d.units;
  return `# ${VN_TITLE} · ${key === "front/opening" ? "Opening verses and introduction" : "Conclusion and colophons"}\n\n${units.map((u) => unit(u).join("\n")).join("\n")}${key === "front/opening" ? `\n## Introduction\n\n${unit(d.introduction).join("\n")}` : ""}\n## Notes\n\n${d.notes.map((n: string) => `- ${n}`).join("\n")}\n`;
}

/* ── Kiraṇatantra with Rāmakaṇṭha's Vṛtti ── */
const ktItemText = (it: KtItem) => (it.kind === "table" ? it.rows.map((r) => r.map((c) => plain(runs(c))).join(" | ")).join("\n") : plain(it.runs));
const ktItemJson = (it: KtItem) => (it.kind === "table" ? { table: it.rows.map((r) => r.map((c) => plain(runs(c)))) } : { list: it.kind === "li", text: plain(it.runs) });

export function ktSegmentList() {
  const title: Record<string, string> = { "front/about": "About this translation", "back/glossary": "Glossary of key terms" };
  return pageKeys(KT).map((key) => ({ key, title: ktUnit(key) ? ktLabel(key) : title[key] ?? key, url: absolute(`/t/${KT}/${key}`), api: absolute(`/api/v1/texts/${KT}/segments/${key}`) }));
}

export function ktDoc(key: string) {
  const l = KT_LICENCE();
  const base = { text: KT, segment: key, version: SITE.version, status: "working draft", url: absolute(`/t/${KT}/${key}`), licences: { translation: LICENCES.translation, sanskrit: { source: l.source, note: l.licence, commercialUse: l.commercialUse } } };
  if (key === "front/about") return { ...base, sections: ktFront().map((m) => ({ heading: m.heading, items: m.items.map(ktItemJson) })) };
  if (key === "back/glossary") return { ...base, items: ktGlossary().items.map(ktItemJson) };
  const u = ktUnit(key);
  if (!u) return null;
  const keys = pageKeys(KT);
  const i = keys.indexOf(key);
  const ch = ktChapterOf(key)!;
  const { source, commentary } = ktSplit(u);
  const pass = (p: (typeof u.passages)[number]) => ({ role: p.role, heading: p.heading, sanskrit: { devanagari: p.devanagari, iast: p.iast }, translation: p.english.map(plain), notes: p.notes.map(plain) });
  return {
    ...base, number: key, label: ktLabel(key), kind: u.kind, verses: u.verses, title: u.title ? plain(u.title) : null, chapter: { number: ch.n, name: ch.name, english: ch.english },
    citation: `The Visarga editors, trans., ${KT_TITLE}, ${SITE.version}, ${ktLabel(key)}. Visarga, ${SITE.year}. ${absolute(`/t/${KT}/${key}`)}`,
    intro: u.intro.map(plain), root: source.map(pass), commentary: commentary.map(pass), variants: ktVariantEntries(u),
    navigation: { previous: i > 0 ? absolute(`/api/v1/texts/${KT}/segments/${keys[i - 1]}`) : null, next: i < keys.length - 1 ? absolute(`/api/v1/texts/${KT}/segments/${keys[i + 1]}`) : null },
  };
}

export function ktMarkdown(key: string): string | null {
  const d = ktDoc(key) as Record<string, any> | null;
  if (!d) return null;
  if (key === "front/about") return `# ${KT_TITLE} · About this translation\n\n${ktFront().map((m) => `## ${m.heading}\n\n${m.items.map((it) => (it.kind === "li" ? `- ${ktItemText(it)}` : ktItemText(it))).join("\n\n")}`).join("\n\n")}\n`;
  if (key === "back/glossary") return `# ${KT_TITLE} · Glossary of key terms\n\n${ktGlossary().items.map(ktItemText).join("\n\n")}\n`;
  const show = (p: any) => [...(p.heading ? [`### ${p.heading}`, ""] : []), p.sanskrit.devanagari, "", p.sanskrit.iast, "", ...p.translation.flatMap((t: string) => [t, ""]), ...p.notes.map((n: string) => `Note: ${n}\n`)];
  return [
    `# ${KT_TITLE} · ${d.label}${d.title ? ` · ${d.title}` : ""}`, "",
    ...(d.intro as string[]).flatMap((t) => [t, ""]),
    ...(d.root as any[]).flatMap(show),
    ...(d.commentary.length ? ["## Rāmakaṇṭha’s Vṛtti", "", ...(d.commentary as any[]).flatMap(show)] : []),
    ...(d.variants.length ? ["## Variants", "", ...(d.variants as any[]).map((v) => `- ${v.locus}${v.readings.map((r: any) => ` · ${r.source}: ${r.text}`).join("")}${v.note ? ` · ${v.note}` : ""}`), ""] : []),
    "## Cite", "", d.citation, "", `Translation: ${LICENCES.translation.credit}, ${LICENCES.translation.name}. Sanskrit: ${d.licences.sanskrit.source}. ${d.licences.sanskrit.note}; not cleared for commercial use.`, "",
  ].join("\n");
}

/* ── Parātriṃśikāvivaraṇa ── */
export function ptSegmentList() {
  const title: Record<string, string> = { "front/about": "Edition note", "back/apparatus": "Apparatus" };
  return pageKeys(PT).map((key) => ({ key, title: ptUnit(key) ? ptUnit(key)!.label : title[key] ?? key, url: absolute(`/t/${PT}/${key}`), api: absolute(`/api/v1/texts/${PT}/segments/${key}`) }));
}

export function ptDoc(key: string) {
  const l = PT_LICENCE();
  const base = { text: PT, segment: key, version: SITE.version, status: "working draft, unfinished", url: absolute(`/t/${PT}/${key}`), licences: { translation: LICENCES.translation, sanskrit: { source: l.source, note: l.licence, commercialUse: l.commercialUse } } };
  if (key === "front/about") return { ...base, subtitle: ptSubtitle(), items: ptAbout().map((a) => ({ list: a.kind === "li", text: plain(a.runs) })) };
  if (key === "back/apparatus") return { ...base, sigla: ptSigla(), entries: ptEntries().map((e) => ({ ...e.entry, instalment: e.instalment, unit: e.unit })) };
  const u = ptUnit(key);
  if (!u) return null;
  const keys = pageKeys(PT);
  const i = keys.indexOf(key);
  const inst = ptInstalmentOf(key)!;
  return {
    ...base, number: key, label: u.label, title: u.title ? plain(u.title) : null, instalment: inst.id, printedPages: `KSTS ${u.pages}`,
    citation: `The Visarga editors, trans., ${PT_TITLE}, ${SITE.version}, ${u.label}. Visarga, ${SITE.year}. ${absolute(`/t/${PT}/${key}`)}`,
    sanskrit: { devanagari: u.devanagari, iast: u.iast }, translation: u.english.map((e) => plain(e.runs)),
    tippani: u.tippani.map(plain), notes: u.notes.map(plain), apparatus: u.apparatus,
    navigation: { previous: i > 0 ? absolute(`/api/v1/texts/${PT}/segments/${keys[i - 1]}`) : null, next: i < keys.length - 1 ? absolute(`/api/v1/texts/${PT}/segments/${keys[i + 1]}`) : null },
  };
}

export function ptMarkdown(key: string): string | null {
  const d = ptDoc(key) as Record<string, any> | null;
  if (!d) return null;
  if (key === "front/about") return `# ${PT_TITLE} · Edition note\n\n${d.subtitle}\n\n${d.items.map((i: { list: boolean; text: string }) => (i.list ? `- ${i.text}` : i.text)).join("\n\n")}\n`;
  if (key === "back/apparatus") return `# ${PT_TITLE} · Apparatus\n\n${(d.entries as any[]).map((e) => `- ${e.id} · ${e.locus} · ${e.kind}${e.lemma ? ` · ${e.lemma}` : ""}${e.readings.length ? ` · ${e.readings.map((r: any) => `${r.source}: ${r.text}`).join("; ")}` : ""}${e.options?.length ? ` · ${e.options.join(" / ")}` : ""}${e.note ? ` · ${e.note}` : ""}`).join("\n")}\n`;
  return [
    `# ${PT_TITLE} · ${d.label}${d.title ? ` · ${d.title}` : ""}`, "", ...d.sanskrit.devanagari, "", ...d.sanskrit.iast, "", ...d.translation.flatMap((t: string) => [t, ""]),
    ...(d.tippani.length ? ["## Ṭippaṇī", "", ...d.tippani.map((n: string) => `- ${n}`), ""] : []),
    ...(d.notes.length ? ["## Notes", "", ...d.notes.map((n: string) => `- ${n}`), ""] : []),
    ...(d.apparatus.length ? ["## Apparatus", "", ...(d.apparatus as any[]).map((e) => `- ${e.id} · ${e.kind}${e.lemma ? ` · ${e.lemma}` : ""}${e.note ? ` · ${e.note}` : ""}`), ""] : []),
    "## Cite", "", d.citation, "", `Translation: ${LICENCES.translation.credit}, ${LICENCES.translation.name}. Sanskrit: ${d.licences.sanskrit.source}. ${d.licences.sanskrit.note}; not cleared for commercial use.`, "",
  ].join("\n");
}

/* ── Yogasūtra with Vyāsa's Bhāṣya and Vācaspati Miśra's Tattvavaiśāradī ── */
export function ysSegmentList() {
  const title: Record<string, string> = { "front/about": "About this translation", "front/mangala": "The opening benedictions", "back/notes": "Variant readings and edition notes" };
  return pageKeys(YS).map((key) => ({ key, title: ysUnit(key) ? `Sūtra ${key}` : title[key] ?? key, url: absolute(`/t/${YS}/${key}`), api: absolute(`/api/v1/texts/${YS}/segments/${key}`) }));
}

const ysBlockDoc = (b: YsBlock) => ({ role: b.role === "bha" ? "Bhāṣya" : "Ṭīkā", sanskrit: { devanagari: b.devanagari, iast: b.iast }, translation: b.en.map(plain) });

export function ysDoc(key: string) {
  const l = YS_LICENCE();
  const base = { text: YS, segment: key, version: SITE.version, status: "draft, awaiting philological revision", url: absolute(`/t/${YS}/${key}`), licences: { translation: LICENCES.translation, sanskrit: { source: l.source, note: l.licence, commercialUse: l.commercialUse } } };
  const noteDoc = (id: number) => { const n = ysNote(id); return n ? { id: `V${n.id}`, place: n.place, printed: n.printed ? plain(n.printed) : null, variant: n.variant ? plain(n.variant) : null, note: plain(n.note) } : { id: `V${id}`, note: null }; };
  if (key === "front/about") return { ...base, items: ysOrientation().map((p) => ({ text: plain(p) })) };
  if (key === "front/mangala") return { ...base, introduction: ysMangala().intro.map(plain), benedictions: ysMangala().items.map((m) => ({ heading: plain(m.heading), blocks: m.blocks.map(ysBlockDoc), notes: m.noteIds.map(noteDoc) })) };
  if (key === "back/notes") return { ...base, introduction: ysNotesIntro().map(plain), notes: ysNotes().map((n) => noteDoc(n.id)), notesNotYetWritten: ysMissingNotes().map((id) => `V${id}`) };
  const u = ysUnit(key);
  if (!u) return null;
  const keys = pageKeys(YS);
  const i = keys.indexOf(key);
  return {
    ...base, number: key, pada: u.pada, section: ysSectionOf(key)?.title,
    citation: `The Visarga editors, trans., ${YS_TITLE}, ${SITE.version}, sūtra ${key}. Visarga, ${SITE.year}. ${absolute(`/t/${YS}/${key}`)}`,
    editorsIntroduction: u.lead ? { title: u.lead.title, paragraphs: u.lead.intro.map(plain) } : null,
    sanskrit: { devanagari: u.sutra.devanagari, iast: u.sutra.iast }, translation: plain(u.sutra.en),
    commentary: { by: "Vyāsa’s Bhāṣya and Vācaspati Miśra’s Tattvavaiśāradī", before: u.before.map(ysBlockDoc), blocks: u.blocks.map(ysBlockDoc), continued: u.more.map((m) => ({ title: m.title, introduction: m.intro.map(plain), blocks: m.blocks.map(ysBlockDoc) })) },
    notes: u.noteIds.map(noteDoc),
    navigation: { previous: i > 0 ? absolute(`/api/v1/texts/${YS}/segments/${keys[i - 1]}`) : null, next: i < keys.length - 1 ? absolute(`/api/v1/texts/${YS}/segments/${keys[i + 1]}`) : null },
  };
}

export function ysMarkdown(key: string): string | null {
  const d = ysDoc(key) as Record<string, any> | null;
  if (!d) return null;
  if (key === "front/about") return `# ${YS_TITLE} · About this translation\n\n${d.items.map((i: { text: string }) => i.text).join("\n\n")}\n`;
  const note = (n: any) => `- ${n.id}${n.place ? ` · ${n.place}` : ""}${n.printed ? ` · printed: ${n.printed}` : ""}${n.variant ? ` · variant: ${n.variant}` : ""}${n.note ? ` · ${n.note}` : " · (the note is not yet in the editors’ document)"}`;
  const blk = (b: any) => [`### ${b.role}`, "", b.sanskrit.devanagari, "", b.sanskrit.iast, "", ...b.translation.flatMap((t: string) => [t, ""])];
  if (key === "front/mangala") return [`# ${YS_TITLE} · The opening benedictions`, "", ...d.introduction.flatMap((t: string) => [t, ""]), ...d.benedictions.flatMap((m: any) => [`## ${m.heading}`, "", ...m.blocks.flatMap(blk), ...m.notes.map(note), ""])].join("\n");
  if (key === "back/notes") return [`# ${YS_TITLE} · Variant readings and edition notes`, "", ...d.introduction.flatMap((t: string) => [t, ""]), ...(d.notesNotYetWritten.length ? [`Notes not yet written: ${d.notesNotYetWritten.length} (${d.notesNotYetWritten[0]} and others).`, ""] : []), ...d.notes.map(note), ""].join("\n");
  return [
    `# ${YS_TITLE} · Sūtra ${key}`, "", ...(d.editorsIntroduction ? [`## ${d.editorsIntroduction.title}`, "", ...d.editorsIntroduction.paragraphs.flatMap((t: string) => [t, ""])] : []),
    ...d.commentary.before.flatMap(blk), d.sanskrit.devanagari, "", d.sanskrit.iast, "", d.translation, "",
    ...d.commentary.blocks.flatMap(blk),
    ...d.commentary.continued.flatMap((m: any) => [`## ${m.title}`, "", ...m.introduction.flatMap((t: string) => [t, ""]), ...m.blocks.flatMap(blk)]),
    ...(d.notes.length ? ["## Notes", "", ...d.notes.map(note), ""] : []),
    "## Cite", "", d.citation, "", `Translation: ${LICENCES.translation.credit}, ${LICENCES.translation.name}. Sanskrit: ${d.licences.sanskrit.source}. ${d.licences.sanskrit.note}; not cleared for commercial use.`, "",
  ].join("\n");
}

/* ── Gauḍapādīya Kārikā with the Māṇḍūkya Upaniṣad ── */
export function gkSegmentList() {
  const title: Record<string, string> = { "front/about": "About this translation", "back/instalments": "The instalments", "back/questions": "Open questions", "back/decisions": "Decisions for the whole text" };
  return pageKeys(GK).map((key) => ({ key, title: gkUnit(key) ? gkLabel(key) : title[key] ?? key, url: absolute(`/t/${GK}/${key}`), api: absolute(`/api/v1/texts/${GK}/segments/${key}`) }));
}

export function gkDoc(key: string) {
  const l = GK_LICENCE();
  const base = { text: GK, segment: key, version: SITE.version, status: "working draft", url: absolute(`/t/${GK}/${key}`), licences: { translation: LICENCES.translation, sanskrit: { source: l.source, note: l.licence, commercialUse: l.commercialUse } } };
  if (key === "front/about") return { ...base, items: gkAbout().map((a) => ({ text: plain(a.runs) })) };
  if (key === "back/instalments") return { ...base, instalments: gkInstalments().map((x) => ({ n: x.n, title: x.title, introduction: x.intro.map(plain) })) };
  if (key === "back/questions") return { ...base, questions: gkInstalments().map((x) => ({ instalment: x.n, items: x.questions.map((q) => plain(q.runs)) })) };
  if (key === "back/decisions") return { ...base, introduction: gkDecisions().intro ? plain(gkDecisions().intro!) : null, decisions: gkDecisions().items.map(plain) };
  const u = gkUnit(key);
  if (!u) return null;
  const keys = pageKeys(GK);
  const i = keys.indexOf(key);
  const line = (x: { devanagari: string; iast: string; english: import("../import/manuscript").Para }) => ({ devanagari: x.devanagari, iast: x.iast, translation: plain(x.english) });
  return {
    ...base, number: key, label: gkLabel(key), prakarana: u.prakarana,
    citation: `The Visarga editors, trans., ${GK_TITLE}, ${SITE.version}, ${gkIsMu(key) ? "section" : "kārikā"} ${gkIsMu(key) ? key.slice(3) : key}. Visarga, ${SITE.year}. ${absolute(`/t/${GK}/${key}`)}`,
    lead: u.lead ? line(u.lead) : null,
    sanskrit: { devanagari: u.devanagari, iast: u.iast }, translation: plain(u.english),
    colophon: u.colophon ? line(u.colophon) : null,
    notes: u.notes.map((n) => plain(n.runs)), apparatus: u.apparatus,
    navigation: { previous: i > 0 ? absolute(`/api/v1/texts/${GK}/segments/${keys[i - 1]}`) : null, next: i < keys.length - 1 ? absolute(`/api/v1/texts/${GK}/segments/${keys[i + 1]}`) : null },
  };
}

export function gkMarkdown(key: string): string | null {
  const d = gkDoc(key) as Record<string, any> | null;
  if (!d) return null;
  if (gkUnit(key)) {
    const app = (d.apparatus as import("../import/gaudapadiya").GkEntry[]).flatMap((a) => [`### ${a.id} · ${a.kind}`, "", ...(a.lemma ? [`Lemma: ${a.lemma}`, ""] : []), ...a.readings.map((r) => `- ${r.source}: ${r.text}`), ...(a.adopted ? [`Adopted: ${a.adopted}`] : []), ...(a.note ? [a.note] : []), ""]);
    const extra = (x: { devanagari: string; iast: string; translation: string } | null) => (x ? [x.devanagari, "", x.iast, "", x.translation, ""] : []);
    return [
      `# ${GK_TITLE} · ${d.label}`, "", ...extra(d.lead), d.sanskrit.devanagari, "", d.sanskrit.iast, "", d.translation, "", ...extra(d.colophon),
      ...(d.notes.length ? ["## Notes", "", ...d.notes.map((n: string) => `- ${n}`), ""] : []),
      ...(app.length ? ["## Apparatus", "", ...app] : []),
      "## Cite", "", d.citation, "", `Translation: ${LICENCES.translation.credit}, ${LICENCES.translation.name}. Sanskrit: ${d.licences.sanskrit.source}. ${d.licences.sanskrit.note}; not cleared for commercial use.`, "",
    ].join("\n");
  }
  if (key === "front/about") return `# ${GK_TITLE} · About this translation\n\n${d.items.map((i: { text: string }) => i.text).join("\n\n")}\n`;
  if (key === "back/instalments") return `# ${GK_TITLE} · The instalments\n\n${(d.instalments as { n: number; title: string; introduction: string[] }[]).map((x) => `## Instalment ${x.n}: ${x.title}\n\n${x.introduction.join("\n\n")}`).join("\n\n")}\n`;
  if (key === "back/questions") return `# ${GK_TITLE} · Open questions\n\n${(d.questions as { instalment: number; items: string[] }[]).map((x) => `## Instalment ${x.instalment}\n\n${x.items.map((q) => `- ${q}`).join("\n")}`).join("\n\n")}\n`;
  return `# ${GK_TITLE} · Decisions for the whole text\n\n${d.introduction ? `${d.introduction}\n\n` : ""}${(d.decisions as string[]).map((q, i) => `${i + 1}. ${q}`).join("\n")}\n`;
}

/* ── Mālinīvijayavārttika, Kāṇḍas I and II ── */
const MVV_MATTER: Record<string, string> = {
  "front/about": "About this edition", "back/colophon": "Colophon of Kāṇḍa I", "back/colophon-ii": "Colophon of Kāṇḍa II", "back/corrections": "Corrections to the e-text",
  "back/questions": "Open questions", "back/glossary": "Glossary of key terms", "back/index": "Index of works and authors cited",
};
export function mvvSegmentList() {
  return pageKeys(MVV).map((key) => ({ key, title: mvvVerse(key) ? `Verse ${key}` : MVV_MATTER[key] ?? key, url: absolute(`/t/${MVV}/${key}`), api: absolute(`/api/v1/texts/${MVV}/segments/${key}`) }));
}

export function mvvDoc(key: string) {
  const l = MVV_LICENCE();
  const base = { text: MVV, segment: key, part: mvvPartOf(key), version: SITE.version, status: "working draft", url: absolute(`/t/${MVV}/${key}`), licences: { translation: LICENCES.translation, sanskrit: { source: l.source, note: l.licence, commercialUse: l.commercialUse } } };
  if (key === "front/about") {
    const h = mvvHub();
    return { ...base, items: h.intro.map((r) => ({ text: plain(r) })), sigla: mvvSigla().map(([siglum, witness]) => ({ siglum, witness })), conventions: h.witnesses.conventions.map((c) => plain(c.runs)) };
  }
  if (key === "back/colophon" || key === "back/colophon-ii") { const c = mvvColophon(key === "back/colophon" ? 1 : 2); return { ...base, sanskrit: { devanagari: c.devanagari, iast: c.iast }, translation: plain(c.english) }; }
  if (key === "back/corrections") return { ...base, corrections: mvvCorrections().items, source: mvvCorrections().source, scope: mvvCorrections().scope };
  if (key === "back/questions") return { ...base, questions: mvvQuestions().groups.flatMap((g) => g.items.map((q) => ({ group: g.title, text: plain(q.runs) }))) };
  if (key === "back/glossary") return { ...base, glossary: mvvGlossary().rows.map((r) => ({ term: plain(r.term), sense: plain(r.sense), comment: plain(r.comment), occursAt: r.occurs })) };
  if (key === "back/index") return { ...base, index: mvvIndex().groups.map((g) => ({ group: g.title, entries: g.items.map((q) => plain(q.runs)) })) };
  const v = mvvVerse(key);
  if (!v) return null;
  const keys = pageKeys(MVV);
  const i = keys.indexOf(key);
  return {
    ...base, number: key, section: v.section.title, division: v.division.title,
    citation: `The Visarga editors, trans., ${MVV_TITLE}, ${SITE.version}, verse ${key}. Visarga, ${SITE.year}. ${absolute(`/t/${MVV}/${key}`)}`,
    sanskrit: { devanagari: v.devanagari, iast: v.iast }, translation: plain(v.english), notes: v.notes.map((n) => plain(n.runs)), apparatus: v.apparatus,
    navigation: { previous: i > 0 ? absolute(`/api/v1/texts/${MVV}/segments/${keys[i - 1]}`) : null, next: i < keys.length - 1 ? absolute(`/api/v1/texts/${MVV}/segments/${keys[i + 1]}`) : null },
  };
}

export function mvvMarkdown(key: string): string | null {
  const d = mvvDoc(key) as Record<string, any> | null;
  if (!d) return null;
  if (mvvVerse(key)) {
    const app = (d.apparatus as VnApparatus[]).flatMap((a) => [`### ${a.id} · ${a.kind}, ${a.status}`, "", `Lemma: ${a.lemma}`, "", ...a.readings.map((r) => `- ${r.text} [${r.sigla.join(", ")}]${r.adopted ? " (adopted)" : ""}`), ...a.renderings.map((r) => `- ${r.status}: “${r.en}”${r.credit ? ` (${r.credit})` : ""}`), ""]);
    return [
      `# ${MVV_TITLE} · Verse ${d.number}`, "", d.sanskrit.devanagari, "", d.sanskrit.iast, "", d.translation, "",
      ...(d.notes.length ? ["## Notes", "", ...d.notes.map((n: string) => `- ${n}`), ""] : []),
      ...(app.length ? ["## Apparatus", "", ...app] : []),
      "## Cite", "", d.citation, "", `Translation: ${LICENCES.translation.credit}, ${LICENCES.translation.name}. Sanskrit: ${d.licences.sanskrit.source}. ${d.licences.sanskrit.note}; not cleared for commercial use.`, "",
    ].join("\n");
  }
  const head = `# ${MVV_TITLE} · ${MVV_MATTER[key]}\n\n`;
  if (key === "front/about") return `${head}${d.items.map((i: { text: string }) => i.text).join("\n\n")}\n`;
  if (key === "back/colophon" || key === "back/colophon-ii") return `${head}${d.sanskrit.devanagari ? `${d.sanskrit.devanagari}\n\n` : ""}${d.sanskrit.iast}\n\n${d.translation}\n`;
  if (key === "back/corrections") return `${head}${(d.corrections as { segment: string; from: string; to: string; note: string }[]).map((c) => `- ${c.segment.replace("mvv.", "")}: ${c.from} → ${c.to}${c.note ? ` (${c.note})` : ""}`).join("\n")}\n`;
  if (key === "back/glossary") return `${head}${(d.glossary as { term: string; sense: string; comment: string; occursAt: string }[]).map((g) => `- ${g.term}: ${g.sense}. ${g.comment} (${g.occursAt})`).join("\n")}\n`;
  if (key === "back/index") return `${head}${(d.index as { group: string; entries: string[] }[]).map((g) => `## ${g.group}\n\n${g.entries.map((e) => `- ${e}`).join("\n")}`).join("\n\n")}\n`;
  return `${head}${(d.questions as { group: string; text: string }[]).map((q) => `- ${q.text}`).join("\n")}\n`;
}

const sdVerse = (v: SVerse) => ({ devanagari: v.devanagari, iast: v.iast, translation: plain(v.en) });
const sdPassage = (x: SPassage) => ({ devanagari: x.devanagari, iast: x.iast, translation: x.en.map(plain) });
const sdMatter = (m: SMatter) => ({ label: m.label, pages: m.pages, verses: m.verses.map(sdVerse), passages: m.prose.map(sdPassage), notes: m.notes });

export function siddhiSegmentList(slug: SiddhiSlug) {
  const title: Record<string, string> = { "front/about": "About this translation", "front/opening": "Title", "back/closing": "Colophon" };
  return pageKeys(slug).map((key) => {
    const it = /^\d+$/.test(key) ? siddhiItem(slug, Number(key)) : null;
    return { key, title: it ? siddhiHeading(it) : title[key] ?? key, url: absolute(`/t/${slug}/${key}`), api: absolute(`/api/v1/texts/${slug}/segments/${key}`) };
  });
}

export function siddhiDoc(slug: SiddhiSlug, key: string) {
  const l = SIDDHI_LICENCE();
  const t = siddhiText(slug);
  const base = { text: slug, segment: key, version: SITE.version, status: "working draft", url: absolute(`/t/${slug}/${key}`), licences: { translation: LICENCES.translation, sanskrit: { source: l.source, name: l.licence, url: l.licenceUrl, commercialUse: l.commercialUse } } };
  if (key === "front/about") return { ...base, items: siddhiAbout().map((a) => ({ list: a.kind === "li", text: plain(a.runs) })) };
  if (key === "front/opening") return { ...base, ...(t.front ? sdMatter(t.front) : {}) };
  if (key === "back/closing") return { ...base, units: t.back.map(sdMatter) };
  const it = /^\d+$/.test(key) ? siddhiItem(slug, Number(key)) : undefined;
  if (!it) return null;
  const last = siddhiItems(slug).length;
  return {
    ...base, number: it.key, label: it.label, title: it.title, printedPages: it.pages ? `KSTS 34, ${it.pages}` : null,
    citation: `The Visarga editors, trans., ${siddhiTitle(slug)}, ${SITE.version}, part ${it.key}. Visarga, ${SITE.year}. ${absolute(`/t/${slug}/${it.key}`)}`,
    introduction: it.lead ? { title: it.lead.title, pages: it.lead.pages, paragraphs: it.lead.paras.map(plain) } : null,
    verses: it.verses.map(sdVerse), passages: it.prose.map(sdPassage),
    commentary: it.vrtti.length ? { by: t.vrttiBy, label: it.vrttiLabel, passages: it.vrtti.map(sdPassage) } : null,
    notes: it.notes,
    navigation: { previous: absolute(`/api/v1/texts/${slug}/segments/${it.key === 1 ? "front/opening" : it.key - 1}`), next: absolute(`/api/v1/texts/${slug}/segments/${it.key < last ? it.key + 1 : "back/closing"}`) },
  };
}

export function siddhiMarkdown(slug: SiddhiSlug, key: string): string | null {
  const d = siddhiDoc(slug, key) as Record<string, any> | null;
  if (!d) return null;
  const title = siddhiTitle(slug);
  const passage = (x: { devanagari: string; iast: string; translation: string[] }) => [x.devanagari, "", x.iast, "", ...x.translation.flatMap((e) => [e, ""])];
  const verse = (v: { devanagari: string[]; iast: string[]; translation: string }) => [...v.devanagari, "", ...v.iast, "", v.translation, ""];
  if (/^\d+$/.test(key)) {
    return [
      `# ${title} · ${d.label}${d.title ? `: ${d.title}` : ""}`, "",
      ...d.verses.flatMap(verse), ...d.passages.flatMap(passage),
      ...(d.commentary ? [`## ${d.commentary.by}`, "", ...d.commentary.passages.flatMap(passage)] : []),
      ...d.notes.flatMap((n: string) => [`Note. ${n}`, ""]),
      "## Cite", "", d.citation, "", `Translation: ${LICENCES.translation.credit}, ${LICENCES.translation.name}. Sanskrit: ${d.licences.sanskrit.source}. ${d.licences.sanskrit.name}; not cleared for commercial use.`, "",
    ].join("\n");
  }
  if (key === "front/about") return `# ${title} · About this translation\n\n${d.items.map((i: { list: boolean; text: string }) => (i.list ? `- ${i.text}` : i.text)).join("\n\n")}\n`;
  const units: Record<string, any>[] = key === "back/closing" ? d.units : [d];
  return `# ${title} · ${key === "front/opening" ? "Title" : "Colophon"}\n\n${units.map((u) => [`## ${u.label}`, "", ...u.verses.flatMap(verse), ...u.passages.flatMap(passage), ...u.notes.flatMap((n: string) => [`Note. ${n}`, ""])].join("\n")).join("\n")}\n`;
}

const nbPassageDoc = (p: NbPassage) => ({ label: p.label, pages: p.pages, devanagari: p.devanagari, iast: p.iast, translation: p.en.map(plain), notes: p.notes.map(plain), variants: p.variants });
const nbUnitDoc = (u: NbUnit) => ({ label: u.label, pages: u.pages, verses: u.verses.map((v) => ({ devanagari: v.devanagari, iast: v.iast, translation: plain(v.en) })), notes: u.notes.map(plain), variants: u.variants, passages: u.passages.map(nbPassageDoc) });

export function nbSegmentList() {
  const title: Record<string, string> = { "front/about": "About this translation", "front/opening": "Dharmottara’s opening verse", "back/closing": "Closing verses" };
  return pageKeys(NB).map((key) => ({ key, title: /^\d/.test(key) ? `Sūtra ${key}` : title[key] ?? key, url: absolute(`/t/${NB}/${key}`), api: absolute(`/api/v1/texts/${NB}/segments/${key}`) }));
}

export function nbDoc(key: string) {
  const l = NB_LICENCE();
  const base = { text: NB, segment: key, version: SITE.version, status: "working draft", url: absolute(`/t/${NB}/${key}`), licences: { translation: LICENCES.translation, sanskrit: { source: l.source, note: l.licence } } };
  if (key === "front/about") return { ...base, items: nbAbout().map((a) => ({ list: a.kind === "li", text: plain(a.runs) })) };
  if (key === "front/opening") return { ...base, ...nbUnitDoc(nbOpening()) };
  if (key === "back/closing") return { ...base, units: nbClosing().map(nbUnitDoc) };
  const u = nbSutra(key);
  if (!u) return null;
  const keys = nbSutras().map((x) => x.key!);
  const i = keys.indexOf(key);
  const pv = parseVariants([...u.variants, ...u.passages.flatMap((p) => p.variants)]);
  return {
    ...base, number: key, chapter: chapterOf(key), printedPages: u.pages ? `KSS 22, ${u.pages}` : null,
    citation: `The Visarga editors, trans., ${NB_TITLE}, ${SITE.version}, sūtra ${key}. Visarga, ${SITE.year}. ${absolute(`/t/${NB}/${key}`)}`,
    sanskrit: { devanagari: u.verses.flatMap((v) => v.devanagari), iast: u.verses.flatMap((v) => v.iast) },
    translation: u.verses.map((v) => plain(v.en)), notes: u.notes.map(plain),
    commentary: { by: "Dharmottara’s Ṭīkā", passages: u.passages.map(nbPassageDoc) },
    variantReadings: pv.variants, variantRemarks: pv.remarks, siglaKey: NB_SIGLA,
    navigation: { previous: absolute(`/api/v1/texts/${NB}/segments/${i === 0 ? "front/opening" : keys[i - 1]}`), next: absolute(`/api/v1/texts/${NB}/segments/${i < keys.length - 1 ? keys[i + 1] : "back/closing"}`) },
  };
}

export function nbMarkdown(key: string): string | null {
  const d = nbDoc(key) as Record<string, any> | null;
  if (!d) return null;
  const pass = (p: { label: string; pages: string | null; devanagari: string; iast: string[]; translation: string[]; notes: string[] }) => [`### ${p.label}${p.pages ? ` · ${p.pages}` : ""}`, "", p.devanagari, "", ...p.iast.flatMap((x) => [x, ""]), ...p.translation.flatMap((e) => [e, ""]), ...p.notes.flatMap((n) => [`Note. ${n}`, ""])];
  if (/^\d/.test(key)) {
    return [
      `# ${NB_TITLE} · Sūtra ${key}`, "", ...d.sanskrit.devanagari, "", ...d.sanskrit.iast, "", ...d.translation.flatMap((t: string) => [t, ""]),
      ...d.notes.flatMap((n: string) => [`Note. ${n}`, ""]),
      "## Dharmottara", "", ...d.commentary.passages.flatMap(pass),
      ...(d.variantReadings.length ? ["## Variant readings", "", ...d.variantReadings.map((v: { lemma: string; reading: string; sigla: string[] }) => `- ${v.lemma}] ${v.reading} (${v.sigla.join(", ")})`), ""] : []),
      "## Cite", "", d.citation, "", `Translation: ${LICENCES.translation.credit}, ${LICENCES.translation.name}.`, "",
    ].join("\n");
  }
  if (key === "front/about") return `# ${NB_TITLE} · About this translation\n\n${d.items.map((i: { list: boolean; text: string }) => (i.list ? `- ${i.text}` : i.text)).join("\n\n")}\n`;
  const units: Record<string, any>[] = key === "back/closing" ? d.units : [d];
  return `# ${NB_TITLE} · ${key === "front/opening" ? "Dharmottara’s opening verse" : "Closing verses"}\n\n${units.map((u) => [`## ${u.label}`, "", ...u.verses.flatMap((v: any) => [...v.devanagari, "", ...v.iast, "", v.translation, ""]), ...u.passages.flatMap(pass)].join("\n")).join("\n")}\n`;
}

const nsPassageDoc = (p: NsPassage) => ({ label: p.label, pages: p.pages, chunks: p.chunks.map((c) => ({ devanagari: c.devanagari, iast: c.iast, translation: c.en.map(plain) })), notes: p.notes.map(plain), variants: p.variants.map((v) => v.replace(/\*/g, "")), closing: p.closing.map(plain) });

export function nsSegmentList() {
  const title: Record<string, string> = { "front/about": "About this translation", "front/instalments": "The thirty instalments" };
  return pageKeys(NS).map((key) => ({ key, title: /^\d/.test(key) ? `Sūtra ${key}` : title[key] ?? key, url: absolute(`/t/${NS}/${key}`), api: absolute(`/api/v1/texts/${NS}/segments/${key}`) }));
}

export function nsDoc(key: string) {
  const l = NS_LICENCE();
  const base = { text: NS, segment: key, version: SITE.version, status: "working draft", url: absolute(`/t/${NS}/${key}`), licences: { translation: LICENCES.translation, sanskrit: { source: l.source, note: l.licence } } };
  if (key === "front/about") return { ...base, items: nsAbout().map((a) => ({ list: a.kind === "li", text: plain(a.runs) })) };
  if (key === "front/instalments") return { ...base, instalments: nsInstalments().map((x) => ({ number: x.n, title: x.title, adhyaya: x.adhyaya, ahnika: x.ahnika, covers: x.covers, printedPages: x.pages })) };
  const u = nsSutra(key);
  if (!u) return null;
  const keys = nsSutras().map((x) => x.key);
  const i = keys.indexOf(key);
  return {
    ...base, number: key, adhyaya: adhyayaOf(key), tag: u.tag, printedPages: u.pages ? `Thakur, ${u.pages}` : null,
    citation: `The Visarga editors, trans., ${NS_TITLE}, ${SITE.version}, sūtra ${key}. Visarga, ${SITE.year}. ${absolute(`/t/${NS}/${key}`)}`,
    sanskrit: { devanagari: [u.verse.devanagari], iast: u.verse.iast },
    translation: [plain(u.verse.en)], notes: u.notes.map(plain),
    laterCommentaries: u.later,
    commentary: {
      by: "Vātsyāyana’s Bhāṣya",
      before: u.before.map((g) => ({ title: g.title, pages: g.pages, lines: g.lines.map(plain), passages: g.passages.map(nsPassageDoc) })),
      passages: u.passages.map(nsPassageDoc),
    },
    variantRemarks: nsRemarks(u), siglaKey: NS_SIGLA,
    navigation: { previous: i === 0 ? absolute(`/api/v1/texts/${NS}/segments/front/instalments`) : absolute(`/api/v1/texts/${NS}/segments/${keys[i - 1]}`), next: i < keys.length - 1 ? absolute(`/api/v1/texts/${NS}/segments/${keys[i + 1]}`) : null },
  };
}

export function nsMarkdown(key: string): string | null {
  const d = nsDoc(key) as Record<string, any> | null;
  if (!d) return null;
  if (key === "front/about") return `# ${NS_TITLE} · About this translation\n\n${d.items.map((i: { list: boolean; text: string }) => (i.list ? `- ${i.text}` : i.text)).join("\n\n")}\n`;
  if (key === "front/instalments") return `# ${NS_TITLE} · The thirty instalments\n\n${d.instalments.map((x: any) => `${x.number}. ${x.title} (adhyāya ${x.adhyaya}, āhnika ${x.ahnika}; ${x.covers}; pp. ${x.printedPages})`).join("\n")}\n`;
  const pass = (p: ReturnType<typeof nsPassageDoc>) => [`### ${p.label}${p.pages ? ` · ${p.pages}` : ""}`, "", ...p.chunks.flatMap((c) => [c.devanagari, "", ...c.iast.flatMap((x) => [x, ""]), ...c.translation.flatMap((e) => [e, ""])]), ...p.notes.flatMap((n) => [`Note. ${n}`, ""]), ...p.closing.flatMap((n) => [n, ""])];
  return [
    `# ${NS_TITLE} · Sūtra ${key}`, "", ...d.sanskrit.devanagari, "", ...d.sanskrit.iast, "", ...d.translation.flatMap((t: string) => [t, ""]),
    ...d.notes.flatMap((n: string) => [`Note. ${n}`, ""]),
    ...d.commentary.before.flatMap((g: any) => [`## ${g.title}`, "", ...g.passages.flatMap(pass)]),
    ...(d.commentary.passages.length ? ["## Bhāṣya", "", ...d.commentary.passages.flatMap(pass)] : []),
    ...(d.variantRemarks.length ? ["## Variant readings", "", ...d.variantRemarks.map((v: string) => `- ${v}`), ""] : []),
    "## Cite", "", d.citation, "", `Translation: ${LICENCES.translation.credit}, ${LICENCES.translation.name}.`, "",
  ].join("\n");
}

const vkRestDoc = (x: VkItem) => x.rest.map((r) => (r.lines ? { kind: r.kind, lines: r.lines } : { kind: r.kind, text: plain(r.runs!) }));
const vkItemDoc = (x: VkItem) => ({ sanskrit: { devanagari: x.devanagari, iast: x.iast }, translation: plain(x.english), variantsAndNotes: vkRestDoc(x) });

export function vkSegmentList() {
  const title: Record<string, string> = { "front/about": "About Kāṇḍa I", "front/about-ii": "About Kāṇḍa II", "front/about-iii": "About Kāṇḍa III", "back/colophon": "Colophon of Kāṇḍa I", "back/colophon-ii": "Colophon of Kāṇḍa II", "back/colophon-iii": "Colophon of Kāṇḍa III" };
  return pageKeys(VK).map((key) => ({ key, title: vkVerseByKey(key) ? `Kārikā ${key}` : title[key] ?? key, url: absolute(`/t/${VK}/${key}`), api: absolute(`/api/v1/texts/${VK}/segments/${key}`) }));
}

export function vkDoc(key: string) {
  const l = VK_LICENCE();
  const mat = vkMatterKanda(key);
  const kk = mat ? mat.k : /^\d/.test(key) ? Number(key[0]) : 1;
  const base = { text: VK, segment: key, part: VK_PARTS[kk], version: SITE.version, status: "working draft", url: absolute(`/t/${VK}/${key}`), licences: { translation: LICENCES.translation, sanskrit: { source: l.source, note: l.licence, commercialUse: l.commercialUse } } };
  if (mat?.kind === "about") return { ...base, items: vkAboutOf(mat.k).map((a) => ({ list: a.kind === "li", text: plain(a.runs) })) };
  if (mat?.kind === "colophon") return { ...base, ...vkItemDoc(vkColophon(mat.k)) };
  const v = vkVerseByKey(key);
  if (!v) return null;
  const keys = pageKeys(VK);
  const i = keys.indexOf(key);
  return {
    ...base, number: key,
    citation: `The Visarga editors, trans., ${VK_TITLE}, ${SITE.version}, kārikā ${key}. Visarga, ${SITE.year}. ${absolute(`/t/${VK}/${key}`)}`,
    ...vkItemDoc(v),
    navigation: { previous: i > 0 ? absolute(`/api/v1/texts/${VK}/segments/${keys[i - 1]}`) : null, next: i < keys.length - 1 ? absolute(`/api/v1/texts/${VK}/segments/${keys[i + 1]}`) : null },
  };
}

export function vkMarkdown(key: string): string | null {
  const d = vkDoc(key) as Record<string, any> | null;
  if (!d) return null;
  if (key.startsWith("front/about")) return `# ${VK_TITLE} · About this translation\n\n${d.items.map((i: { list: boolean; text: string }) => (i.list ? `- ${i.text}` : i.text)).join("\n\n")}\n`;
  const rest = (d.variantsAndNotes as { kind: string; text?: string; lines?: string[] }[]).flatMap((r) => [r.lines ? r.lines.join("\n") : r.kind === "li" ? `- ${r.text}` : r.text!, ""]);
  return [
    `# ${VK_TITLE} · ${key.startsWith("back/colophon") ? "Colophon" : `Kārikā ${key}`}`, "", ...d.sanskrit.devanagari, "", ...d.sanskrit.iast, "", d.translation, "", ...rest,
    ...(d.citation ? ["## Cite", "", d.citation, ""] : []), `Translation: ${LICENCES.translation.credit}, ${LICENCES.translation.name}.`, "",
  ].join("\n");
}

export function snSegmentList() {
  return pageKeys(SN).map((key) => ({ key, title: key === "front/opening" ? "Opening verses" : key === "back/epilogue" ? "Closing niḥṣyanda and colophon" : `Kārikā ${key}`, url: absolute(`/t/${SN}/${key}`), api: absolute(`/api/v1/texts/${SN}/segments/${key}`) }));
}

import { nnSections as nnSectionsForSearch } from "./nirnaya";
const nnExtraDoc = (e: NnExtra): Record<string, unknown> =>
  e.kind === "quote" ? { kind: "quotedVerse", verses: e.quote.verses.map((v) => ({ devanagari: v.devanagari, iast: v.iast })), translation: e.quote.translation.map(plain) } : { kind: e.kind, text: plain(e.runs) };
const nnUnitDoc = (u: NnUnit) => ({ label: u.label, title: u.title, pages: u.pages, devanagari: u.devanagari, iast: u.iast, translation: u.translation.map(plain), extras: u.extras.map(nnExtraDoc) });

export function snDoc(segment: string) {
  const l = SN_LICENCE();
  const base = { text: SN, segment, version: SITE.version, status: "working draft", url: absolute(`/t/${SN}/${segment}`), licences: { translation: LICENCES.translation, sanskrit: l } };
  if (segment === "front/about") return { ...base, items: nnAbout().map((a) => ({ list: a.kind === "li", text: plain(a.runs) })) };
  if (segment === "front/opening") return { ...base, sections: nnOpening().map((s) => ({ heading: s.heading, units: s.units.map(nnUnitDoc) })) };
  if (segment === "back/epilogue") return { ...base, sections: nnClosing().map((s) => ({ heading: s.heading, preface: s.preface.map(nnExtraDoc), units: s.units.map(nnUnitDoc) })) };
  const m = /^([123])\.(\d+)$/.exec(segment);
  const k = m ? snKarika(Number(m[1]), Number(m[2])) : undefined;
  const nn = nnVerses().get(segment);
  if (!k || !nn) return null;
  return {
    ...base, section: k.section, number: k.n, citation: snCitation(segment).replace(/^Kṣemarāja, Spanda-nirṇaya on the Spandakārikā, Sanskrit as in the e-text M00163 \(KSTS 42\), /, "The Visarga editors, trans., The Spandakārikā with Kṣemarāja’s Spandanirṇaya, "),
    instalment: { n: nn.instalment.n, title: nn.instalment.title, pages: nn.instalment.pages },
    sanskrit: { devanagari: nn.verse.devanagari, iast: nn.verse.iast },
    translation: nn.translation.map(plain),
    translatedWithNext: nn.translatedWithNext,
    notes: nn.notes.map(plain),
    commentary: nn.commentary || nn.lead ? { language: "en", paragraphs: [...(nn.lead?.units ?? []), ...(nn.commentary?.units ?? [])].map(nnUnitDoc) } : null,
    variantReadings: [k.verse, k.commentary, k.introduction].flatMap((b) => variantsOf(b as never)).map((v) => ({ lemma: v.lemma, reading: v.reading, sigla: v.sigla })),
    printedPages: k.verse?.pages?.[0]?.n ?? k.commentary?.pages?.[0]?.n ?? null,
    note: nn.isLastOfGroup ? null : `Printed together with ${nn.groupRefs[nn.groupRefs.length - 1]}: the commentary follows the last verse of the group.`,
  };
}

export function snMarkdown(segment: string): string | null {
  const d = snDoc(segment) as Record<string, any> | null;
  if (!d) return null;
  const unit = (u: Record<string, any>) => [`### ${u.label ? `${u.label} · ` : ""}${u.title}${u.pages ? ` (${u.pages})` : ""}`, "", u.devanagari, "", u.iast, "", ...u.translation.flatMap((t: string) => [t, ""]), ...u.extras.flatMap((e: Record<string, any>) => (e.kind === "quotedVerse" ? [...e.verses.flatMap((v: Record<string, string>) => [`> ${v.devanagari}`, `> ${v.iast}`]), ...e.translation.map((t: string) => `> ${t}`), ""] : [e.text, ""]))].join("\n");
  if (segment === "front/about") return `# Spandanirṇaya · About this translation\n\n${d.items.map((i: { list: boolean; text: string }) => (i.list ? `- ${i.text}` : i.text)).join("\n\n")}\n`;
  if (segment === "front/opening") return `# Spandanirṇaya · Opening verses and introduction\n\n${d.sections.map((s: Record<string, any>) => `## ${s.heading}\n\n${s.units.map(unit).join("\n\n")}`).join("\n\n")}\n`;
  if (segment === "back/epilogue") return `# Spandanirṇaya · Closing verses and colophon\n\n${d.sections.map((s: Record<string, any>) => `## ${s.heading}\n\n${s.units.map(unit).join("\n\n")}`).join("\n\n")}\n`;
  return [`# Spandanirṇaya · Kārikā ${segment}`, "", d.sanskrit.devanagari, "", d.sanskrit.iast, "", ...d.translation.flatMap((t: string) => [t, ""]), ...(d.commentary ? ["## Kṣemarāja's Nirṇaya", "", ...d.commentary.paragraphs.map(unit)] : []), "## Cite", "", d.citation, "", `Translation: ${LICENCES.translation.credit}, ${LICENCES.translation.name}. Sanskrit: ${d.licences.sanskrit.source}. ${d.licences.sanskrit.name}; not cleared for commercial use.`, ""].join("\n");
}

export function segmentList() {
  return [
    { key: "front/about", title: "About this edition", url: absolute(`/t/${HEART}/front/about`), api: absolute(`/api/v1/texts/${HEART}/segments/front/about`) },
    { key: "front/opening", title: "Mangala and author’s preface", url: absolute(`/t/${HEART}/front/opening`), api: absolute(`/api/v1/texts/${HEART}/segments/front/opening`) },
    ...sutras().map((s) => ({
      key: String(s.n),
      segmentKey: s.key,
      title: `Sūtra ${s.n}`,
      rendering: plain(s.rendering),
      url: absolute(`/t/${HEART}/${s.n}`),
      api: absolute(`/api/v1/texts/${HEART}/segments/${s.n}`),
    })),
    { key: "back/closing", title: "Closing verses and colophon", url: absolute(`/t/${HEART}/back/closing`), api: absolute(`/api/v1/texts/${HEART}/segments/back/closing`) },
    { key: "back/afterword", title: "Editor’s afterword", url: absolute(`/t/${HEART}/back/afterword`), api: absolute(`/api/v1/texts/${HEART}/segments/back/afterword`) },
    { key: "back/revisions", title: "Revisions in this edition", url: absolute(`/t/${HEART}/back/revisions`), api: absolute(`/api/v1/texts/${HEART}/segments/back/revisions`) },
    { key: "back/glossary", title: "Glossary", url: absolute(`/t/${HEART}/back/glossary`), api: absolute(`/api/v1/texts/${HEART}/segments/back/glossary`) },
  ];
}

export function textDoc(slug: string) {
  const t = textBySlug(slug);
  if (!t) return null;
  const base = { ...textSummary(t), approxUnits: t.approxUnits, kind: t.kind };
  if (slug === SN) return { ...base, licences: { sanskrit: SN_LICENCE() }, segments: snSegmentList() };
  if (slug === SD) return { ...base, licences: { translation: LICENCES.translation, sanskrit: SD_LICENCE() }, segments: sdSegmentList() };
  if (slug === VN) return { ...base, licences: { translation: LICENCES.translation, sanskrit: VN_LICENCE() }, segments: vnSegmentList() };
  if (slug === MVV) return { ...base, licences: { translation: LICENCES.translation, sanskrit: MVV_LICENCE() }, segments: mvvSegmentList() };
  if (slug === GK) return { ...base, licences: { translation: LICENCES.translation, sanskrit: GK_LICENCE() }, segments: gkSegmentList() };
  if (slug === KT) return { ...base, licences: { translation: LICENCES.translation, sanskrit: KT_LICENCE() }, segments: ktSegmentList() };
  if (slug === PT) return { ...base, licences: { translation: LICENCES.translation, sanskrit: PT_LICENCE() }, segments: ptSegmentList() };
  if (slug === YS) return { ...base, licences: { translation: LICENCES.translation, sanskrit: YS_LICENCE() }, segments: ysSegmentList() };
  if (isSiddhi(slug)) return { ...base, licences: { translation: LICENCES.translation, sanskrit: SIDDHI_LICENCE() }, segments: siddhiSegmentList(slug) };
  if (slug === NB) return { ...base, licences: { translation: LICENCES.translation, sanskrit: NB_LICENCE() }, segments: nbSegmentList() };
  if (slug === NS) return { ...base, licences: { translation: LICENCES.translation, sanskrit: NS_LICENCE() }, segments: nsSegmentList() };
  if (slug === VK) return { ...base, licences: { translation: LICENCES.translation, sanskrit: VK_LICENCE() }, segments: vkSegmentList() };
  if (slug === MM) return { ...base, licences: { translation: LICENCES.translation, sanskrit: MM_LICENCE() }, segments: mmSegmentList() };
  if (slug === RASA) return { ...base, licences: RASA_LICENCES(), segments: rasaSegmentList() };
  if (slug !== HEART) return { ...base, segments: [], note: "This text is planned. It has no content yet." };
  return {
    ...base,
    licences: { translation: LICENCES.translation, sanskrit: LICENCES.sanskrit() },
    movements: undefined,
    segments: segmentList(),
  };
}

export const citation = (s: SutraView) =>
  `The Visarga editors, trans., The Heart of Recognition, ${SITE.version}, sūtra ${s.n}. Visarga, 2026. ${absolute(`/t/${HEART}/${s.n}`)}`;

export function sutraDoc(n: number) {
  const s = sutra(n);
  if (!s) return null;
  return {
    text: HEART,
    segment: s.key,
    number: s.n,
    version: SITE.version,
    status: "working draft",
    url: absolute(`/t/${HEART}/${s.n}`),
    citation: citation(s),
    sanskrit: {
      devanagari: s.devanagari.replace(/ /g, " "),
      devanagariStatus: "unproofed",
      iastDivided: s.iast,
      printedPages: s.pages ? { from: s.pages[0], to: s.pages[1], edition: "KSTS vol. 3 (1911)" } : null,
    },
    translation: plain(s.rendering),
    title: secondSutra(n)?.title,
    sutraGloss: secondSutra(n) ? plain(secondSutra(n)!.mula.gloss) : null,
    leadIn: secondSutra(n)?.lead ? { sanskrit: secondSutra(n)!.lead!.sa, english: plain(secondSutra(n)!.lead!.en) } : null,
    commentary: { language: "en", paragraphs: paras(s.commentary), items: secondSutra(n) ? itemsDoc(secondSutra(n)!.vrtti) : [], parallels: plain(s.loci) },
    notes: (secondSutra(n)?.notes ?? []).map((x) => ({ term: plain(x.term), text: plain(x.text) })),
    revisionNote: (secondSutra(n)?.revision ?? []).map(plain),
    commentarySanskrit: s.commentarySanskrit
      ? { text: s.commentarySanskrit, note: "One block, not yet aligned with the English. Gaps in the transcription are marked […]." }
      : null,
    variantReadings: s.variants.map((v) => ({ lemma: v.lemma, reading: v.reading, sigla: v.sigla })),
    siglaKey: "k, kh, g, ṅ: the manuscripts collated in the 1911 KSTS edition",
    members: { unfolding: "members only", forContemplation: "members only", wordByWord: "members only", renderingReasons: "members only" },
    licences: { translation: LICENCES.translation, sanskrit: LICENCES.sanskrit() },
    navigation: {
      previous: n > 1 ? absolute(`/api/v1/texts/${HEART}/segments/${n - 1}`) : absolute(`/api/v1/texts/${HEART}/segments/front/opening`),
      next: n < 20 ? absolute(`/api/v1/texts/${HEART}/segments/${n + 1}`) : null,
    },
  };
}

export function openingDoc() {
  const o = opening();
  return {
    text: HEART,
    segment: "opening",
    version: SITE.version,
    url: absolute(`/t/${HEART}/front/opening`),
    verses: [
      { key: "ph.mangala.1", devanagari: o.invocation.devanagari.join(" ").replace(/ /g, " "), iastDivided: o.invocation.iast.join(" / "), translation: plain(o.invocation.translation) },
      { key: "ph.mangala.2", devanagari: o.verse2.devanagari.join(" ").replace(/ /g, " "), iastDivided: o.verse2.iast.join(" / "), translation: o.verse2.english.map(plain).join(" / ") },
    ],
    introduction: { translation: plain(o.intro.english) },
    mangala: itemsDoc(second().preface.mangala),
    preface: itemsDoc(second().preface.preface.items),
    devanagariStatus: "unproofed",
    licences: { translation: LICENCES.translation, sanskrit: LICENCES.sanskrit() },
  };
}

/** A segment under the standard key ("front/opening", "1", "1.1", "back/closing") or an older one ("opening"). */
export function segmentDocFor(slug: string, key: string) {
  const canon = canonicalKey(slug, key);
  if (!canon) return null;
  const k = slug === SN ? canon : legacyKey(slug, canon);
  const doc = slug === HEART ? segmentDoc(k) : slug === RASA ? rasaDoc(k) : slug === MM ? mmDoc(k) : slug === SN ? snDoc(k) : slug === SD ? sdDoc(k) : slug === VN ? vnDoc(k) : isSiddhi(slug) ? siddhiDoc(slug, k) : slug === NB ? nbDoc(k) : slug === NS ? nsDoc(k) : slug === VK ? vkDoc(k) : slug === MVV ? mvvDoc(k) : slug === GK ? gkDoc(k) : slug === YS ? ysDoc(k) : slug === PT ? ptDoc(k) : slug === KT ? ktDoc(k) : null;
  return doc ? { ...doc, segment: canon, url: absolute(`/t/${slug}/${canon}`) } : null;
}

/** Markdown for a segment under the standard key, or null. */
export function segmentMarkdownFor(slug: string, key: string): string | null {
  const canon = canonicalKey(slug, key);
  if (!canon) return null;
  const k = slug === SN ? canon : legacyKey(slug, canon);
  const heartMatter = (): string | null => {
    if (k === "front/about") return `# The Heart of Recognition · About this edition\n\n${second().about.map((a) => `## ${a.heading}\n\n${a.paras.map(plain).join("\n\n")}`).join("\n\n")}\n`;
    if (k === "back/closing") return `# The Heart of Recognition · Closing verses and colophon\n\n${closingVerses().map((v) => v.map(plain).join("\n")).join("\n\n")}\n`;
    if (k === "back/afterword") return `# The Heart of Recognition · Editor’s afterword\n\n${second().afterword.map(plain).join("\n\n")}\n`;
    if (k === "back/revisions") return `# The Heart of Recognition · Revisions in this edition\n\n${second().revisions.intro.map(plain).join("\n\n")}\n\n${second().revisions.sections.map((x) => `## ${x.heading}\n\n${x.items.map((i) => `- ${plain(i)}`).join("\n")}`).join("\n\n")}\n`;
    if (k === "back/glossary") return `# The Heart of Recognition · Glossary\n\n${glossary().map((g) => `- **${g.term}**: ${plain(g.definition)}`).join("\n")}\n`;
    return null;
  };
  return slug === HEART ? (/^\d+$/.test(k) ? sutraMarkdown(Number(k)) : heartMatter()) : slug === RASA ? rasaMarkdown(k) : slug === MM ? mmMarkdown(k) : slug === SN ? snMarkdown(k) : slug === SD ? sdMarkdown(k) : slug === VN ? vnMarkdown(k) : isSiddhi(slug) ? siddhiMarkdown(slug, k) : slug === NB ? nbMarkdown(k) : slug === NS ? nsMarkdown(k) : slug === VK ? vkMarkdown(k) : slug === MVV ? mvvMarkdown(k) : slug === GK ? gkMarkdown(k) : slug === YS ? ysMarkdown(k) : slug === PT ? ptMarkdown(k) : slug === KT ? ktMarkdown(k) : null;
}

export function segmentDoc(segment: string) {
  const base = { text: HEART, segment, version: SITE.version, url: absolute(`/t/${HEART}/${segment}`), licences: { translation: LICENCES.translation } };
  if (segment === "opening") return openingDoc();
  if (segment === "front/about") return { ...base, sections: second().about.map((a) => ({ heading: a.heading, paragraphs: a.paras.map(plain) })) };
  if (segment === "back/closing") return { ...base, verses: closingVerses().map((v) => v.map(plain)), closingVerses: itemsDoc(second().closing.items), colophon: itemsDoc(second().colophon.items) };
  if (segment === "back/afterword") return { ...base, paragraphs: second().afterword.map(plain) };
  if (segment === "back/revisions") return { ...base, introduction: second().revisions.intro.map(plain), sections: second().revisions.sections.map((x) => ({ heading: x.heading, items: x.items.map(plain) })) };
  if (segment === "back/glossary") return { ...base, entries: glossary().map((g) => ({ term: g.term, definition: plain(g.definition) })) };
  return sutraDoc(Number(segment));
}

/** A sūtra as Markdown, for reading or quoting. */
export function sutraMarkdown(n: number): string | null {
  const d = sutraDoc(n);
  if (!d) return null;
  const lic = d.licences.sanskrit;
  return [
    `# The Heart of Recognition · Sūtra ${d.number}`,
    "",
    `**Sanskrit** (Devanāgarī, generated, unproofed): ${d.sanskrit.devanagari}`,
    "",
    `**Transliteration:** ${d.sanskrit.iastDivided}`,
    "",
    `**Translation:** ${d.translation}`,
    "",
    ...(d.leadIn ? ["## Lead-in", "", d.leadIn.sanskrit, "", d.leadIn.english, ""] : []),
    "## Kṣemarāja's commentary",
    "",
    ...((d.commentary.items as Record<string, any>[]).length ? (d.commentary.items as Record<string, any>[]).flatMap((it) => {
      switch (it.type) {
        case "heading": return [`### ${it.text}`, ""];
        case "sanskrit": return [it.text, ""];
        case "english": return [it.text, ""];
        case "verse": return [...it.lines, ""];
        case "verseTranslation": return [`> ${it.text}`, ""];
        case "source": return [`(${String(it.text).replace(/^\(|\)$/g, "")})`, ""];
        case "plainerTerms": return [`**In plainer terms.** ${it.paragraphs.join(" ")}`, ""];
        case "table": return [`| ${it.head.join(" | ")} |`, `|${it.head.map(() => "---").join("|")}|`, ...it.rows.map((r: string[]) => `| ${r.join(" | ")} |`), ""];
        default: return [];
      }
    }) : d.commentary.paragraphs.flatMap((p) => [p, ""])),
    ...(d.notes.length ? ["## Notes on the terms", "", ...d.notes.map((n) => `- *${n.term}* — ${n.text}`), ""] : []),
    `Parallels: ${d.commentary.parallels}`,
    "",
    "## Variant readings",
    "",
    ...(d.variantReadings.length ? d.variantReadings.map((v) => `- ${v.lemma}] ${v.reading} (${(v.sigla ?? []).join(", ")})`) : ["None recorded."]),
    "",
    "## Cite",
    "",
    d.citation,
    "",
    `Sanskrit: ${lic.source}. ${lic.name}. Translation and commentary: ${LICENCES.translation.credit}, ${LICENCES.translation.name}.`,
    "",
  ].join("\n");
}

/** Plain substring search over the open text. Small and exact; not ranked. */
export function search(q: string, limit = 20) {
  const needle = q.trim().toLowerCase();
  if (needle.length < 2) return [];
  const hits: { segment: string; field: string; snippet: string; url: string }[] = [];
  const fold = (s: string) => s.toLowerCase();
  for (const s of sutras()) {
    const fields: [string, string][] = [
      ["translation", plain(s.rendering)],
      ["transliteration", s.iast],
      ["commentary", paras(s.commentary).join("\n")],
      ["commentarySanskrit", s.commentarySanskrit ?? ""],
    ];
    for (const [field, text] of fields) {
      const i = fold(text).indexOf(needle);
      if (i < 0) continue;
      const a = Math.max(0, i - 60);
      hits.push({ segment: s.key, field, snippet: `${a > 0 ? "…" : ""}${text.slice(a, i + needle.length + 80).replace(/\s+/g, " ")}…`, url: absolute(`/t/${HEART}/${s.n}`) });
      if (hits.length >= limit) return hits;
    }
  }
  for (const x of abSections()) {
    const fields: [string, string][] = [
      ["translation", [...x.bharata.flatMap((b) => b.en.map(plain)), ...x.items.flatMap((it) => it.en.map(plain))].join("\n")],
      ["transliteration", [...x.bharata.flatMap((b) => b.iast), ...x.items.flatMap((it) => it.iast)].join("\n")],
      ["notes", [...x.bharata.flatMap((b) => b.notes.map(plain)), ...x.items.flatMap((it) => it.notes.map(plain))].join("\n")],
    ];
    for (const [field, text] of fields) {
      const i = fold(text).indexOf(needle);
      if (i < 0) continue;
      const a = Math.max(0, i - 60);
      hits.push({ segment: `${RASA}/${x.key}`, field, snippet: `${a > 0 ? "…" : ""}${text.slice(a, i + needle.length + 80).replace(/\s+/g, " ")}…`, url: absolute(`/t/${RASA}/${x.key}`) });
      if (hits.length >= limit) return hits;
    }
  }
  for (const x of rasaSections()) {
    const fields: [string, string][] = [
      ["translation", x.translation.join("\n")],
      ["transliteration", x.iast.join("\n")],
      ["notes", x.notes.join("\n")],
    ];
    for (const [field, text] of fields) {
      const i = fold(text).indexOf(needle);
      if (i < 0) continue;
      const a = Math.max(0, i - 60);
      hits.push({ segment: `${RASA}/${x.n}`, field, snippet: `${a > 0 ? "…" : ""}${text.slice(a, i + needle.length + 80).replace(/\s+/g, " ")}…`, url: absolute(`/t/${RASA}/${x.n}`) });
      if (hits.length >= limit) return hits;
    }
  }
  for (const v of mmVerses()) {
    const par = mmParimala(v.n).units;
    const fields: [string, string][] = [["translation", plain(v.translation)], ["transliteration", v.sanskrit.iast], ["commentary", par.map((u) => plain(u.translation)).join("\n")], ["commentarySanskrit", par.map((u) => u.text.iast).join("\n")], ["notes", v.notes.map(plain).join("\n")]];
    for (const [field, t] of fields) {
      const i = fold(t).indexOf(needle);
      if (i < 0) continue;
      const a = Math.max(0, i - 60);
      hits.push({ segment: `${MM}/${v.n}`, field, snippet: `${a > 0 ? "…" : ""}${t.slice(a, i + needle.length + 80).replace(/\s+/g, " ")}…`, url: absolute(`/t/${MM}/${v.n}`) });
      if (hits.length >= limit) return hits;
    }
  }
  for (const u of sdParas()) {
    const fields: [string, string][] = [["translation", u.translation.map(plain).join("\n")], ["transliteration", u.iast], ["notes", u.notes.flat().map((n) => plain(n.runs)).join("\n")]];
    for (const [field, t] of fields) {
      const i = fold(t).indexOf(needle);
      if (i < 0) continue;
      const a = Math.max(0, i - 60);
      hits.push({ segment: `${SD}/${u.n}`, field, snippet: `${a > 0 ? "…" : ""}${t.slice(a, i + needle.length + 80).replace(/\s+/g, " ")}…`, url: absolute(`/t/${SD}/${u.n}`) });
      if (hits.length >= limit) return hits;
    }
  }
  for (const u of nsSutras()) {
    const ps = nsAllPassages(u);
    const fields: [string, string][] = [
      ["translation", plain(u.verse.en)],
      ["transliteration", u.verse.iast.join("\n")],
      ["commentary", ps.flatMap((p) => p.chunks.flatMap((c) => c.en.map(plain))).join("\n")],
      ["notes", [...u.notes.map(plain), ...ps.flatMap((p) => p.notes.map(plain))].join("\n")],
    ];
    for (const [field, t] of fields) {
      const i = fold(t).indexOf(needle);
      if (i < 0) continue;
      const a = Math.max(0, i - 60);
      hits.push({ segment: `${NS}/${u.key}`, field, snippet: `${a > 0 ? "…" : ""}${t.slice(a, i + needle.length + 80).replace(/\s+/g, " ")}…`, url: absolute(`/t/${NS}/${u.key}`) });
      if (hits.length >= limit) return hits;
    }
  }
  for (const u of gkUnits()) {
    const fields: [string, string][] = [["translation", plain(u.english)], ["transliteration", u.iast], ["notes", u.notes.map((n) => plain(n.runs)).join("\n")]];
    for (const [field, t] of fields) {
      const i = fold(t).indexOf(needle);
      if (i < 0) continue;
      const a = Math.max(0, i - 60);
      hits.push({ segment: `${GK}/${u.key}`, field, snippet: `${a > 0 ? "…" : ""}${t.slice(a, i + needle.length + 80).replace(/\s+/g, " ")}…`, url: absolute(`/t/${GK}/${u.key}`) });
      if (hits.length >= limit) return hits;
    }
  }
  for (const u of ysUnits()) {
    const fields: [string, string][] = [["translation", [plain(u.sutra.en), ...[...u.before, ...u.blocks].flatMap((b) => b.en.map(plain))].join("\n")], ["transliteration", u.sutra.iast], ["notes", u.noteIds.map((id) => ysNote(id)).filter(Boolean).map((n) => plain(n!.note)).join("\n")]];
    for (const [field, t] of fields) {
      const i = fold(t).indexOf(needle);
      if (i < 0) continue;
      const a = Math.max(0, i - 60);
      hits.push({ segment: `${YS}/${u.key}`, field, snippet: `${a > 0 ? "…" : ""}${t.slice(a, i + needle.length + 80).replace(/\s+/g, " ")}…`, url: absolute(`/t/${YS}/${u.key}`) });
      if (hits.length >= limit) return hits;
    }
  }
  for (const u of ktUnits()) {
    const fields: [string, string][] = [["translation", u.passages.map((x) => x.english.map(plain).join("\n")).join("\n")], ["transliteration", u.passages.map((x) => x.iast).join(" ")], ["notes", u.passages.flatMap((x) => x.notes).map(plain).join("\n")]];
    for (const [field, t] of fields) {
      const i = fold(t).indexOf(needle);
      if (i < 0) continue;
      const a = Math.max(0, i - 60);
      hits.push({ segment: `${KT}/${u.key}`, field, snippet: `${a > 0 ? "…" : ""}${t.slice(a, i + needle.length + 80).replace(/\s+/g, " ")}…`, url: absolute(`/t/${KT}/${u.key}`) });
      if (hits.length >= limit) return hits;
    }
  }
  for (const u of ptUnits()) {
    const fields: [string, string][] = [["translation", u.english.map((e) => plain(e.runs)).join("\n")], ["transliteration", u.iast.join(" ")], ["notes", [...u.tippani, ...u.notes].map(plain).join("\n")]];
    for (const [field, t] of fields) {
      const i = fold(t).indexOf(needle);
      if (i < 0) continue;
      const a = Math.max(0, i - 60);
      hits.push({ segment: `${PT}/${u.key}`, field, snippet: `${a > 0 ? "…" : ""}${t.slice(a, i + needle.length + 80).replace(/\s+/g, " ")}…`, url: absolute(`/t/${PT}/${u.key}`) });
      if (hits.length >= limit) return hits;
    }
  }
  for (const v of mvvVerses()) {
    const fields: [string, string][] = [["translation", plain(v.english)], ["transliteration", v.iast], ["notes", v.notes.map((n) => plain(n.runs)).join("\n")]];
    for (const [field, t] of fields) {
      const i = fold(t).indexOf(needle);
      if (i < 0) continue;
      const a = Math.max(0, i - 60);
      hits.push({ segment: `${MVV}/${v.key}`, field, snippet: `${a > 0 ? "…" : ""}${t.slice(a, i + needle.length + 80).replace(/\s+/g, " ")}…`, url: absolute(`/t/${MVV}/${v.key}`) });
      if (hits.length >= limit) return hits;
    }
  }
  for (const v of vkVerses()) {
    const fields: [string, string][] = [
      ["translation", plain(v.english)],
      ["transliteration", v.iast.join("\n")],
      ["notes", v.rest.map((r) => (r.lines ? r.lines.join(" ") : plain(r.runs!))).join("\n")],
    ];
    for (const [field, t] of fields) {
      const i = fold(t).indexOf(needle);
      if (i < 0) continue;
      const a = Math.max(0, i - 60);
      hits.push({ segment: `${VK}/${v.key}`, field, snippet: `${a > 0 ? "…" : ""}${t.slice(a, i + needle.length + 80).replace(/\s+/g, " ")}…`, url: absolute(`/t/${VK}/${v.key}`) });
      if (hits.length >= limit) return hits;
    }
  }
  for (const u of nbSutras()) {
    const fields: [string, string][] = [
      ["translation", u.verses.map((v) => plain(v.en)).join("\n")],
      ["transliteration", u.verses.map((v) => v.iast.join(" ")).join("\n")],
      ["commentary", u.passages.flatMap((p) => p.en.map(plain)).join("\n")],
      ["notes", [...u.notes.map(plain), ...u.passages.flatMap((p) => p.notes.map(plain))].join("\n")],
    ];
    for (const [field, t] of fields) {
      const i = fold(t).indexOf(needle);
      if (i < 0) continue;
      const a = Math.max(0, i - 60);
      hits.push({ segment: `${NB}/${u.key}`, field, snippet: `${a > 0 ? "…" : ""}${t.slice(a, i + needle.length + 80).replace(/\s+/g, " ")}…`, url: absolute(`/t/${NB}/${u.key}`) });
      if (hits.length >= limit) return hits;
    }
  }
  for (const slug of SIDDHI) {
    for (const it of siddhiItems(slug)) {
      const fields: [string, string][] = [
        ["translation", [...it.verses.map((v) => plain(v.en)), ...it.prose.flatMap((x) => x.en.map(plain))].join("\n")],
        ["transliteration", [...it.verses.map((v) => v.iast.join(" ")), ...it.prose.map((x) => x.iast)].join("\n")],
        ["commentary", it.vrtti.flatMap((x) => x.en.map(plain)).join("\n")],
        ["notes", it.notes.join("\n")],
      ];
      for (const [field, t] of fields) {
        const i = fold(t).indexOf(needle);
        if (i < 0) continue;
        const a = Math.max(0, i - 60);
        hits.push({ segment: `${slug}/${it.key}`, field, snippet: `${a > 0 ? "…" : ""}${t.slice(a, i + needle.length + 80).replace(/\s+/g, " ")}…`, url: absolute(`/t/${slug}/${it.key}`) });
        if (hits.length >= limit) return hits;
      }
    }
  }
  for (const s of vnSutras()) {
    const fields: [string, string][] = [["translation", plain(s.sutra.english)], ["transliteration", `${s.sutra.iast} ${s.vrtti.map((u) => u.iast).join(" ")}`], ["commentary", s.vrtti.map((u) => plain(u.english)).join("\n")], ["notes", s.notes.map((n) => plain(n.runs)).join("\n")]];
    for (const [field, t] of fields) {
      const i = fold(t).indexOf(needle);
      if (i < 0) continue;
      const a = Math.max(0, i - 60);
      hits.push({ segment: `${VN}/${s.n}`, field, snippet: `${a > 0 ? "…" : ""}${t.slice(a, i + needle.length + 80).replace(/\s+/g, " ")}…`, url: absolute(`/t/${VN}/${s.n}`) });
      if (hits.length >= limit) return hits;
    }
  }
  for (const sec of nnSectionsForSearch()) {
    for (const u of sec.units) {
      const fields: [string, string][] = [["translation", u.translation.map(plain).join("\n")], ["transliteration", u.iast]];
      for (const [field, t] of fields) {
        const i = fold(t).indexOf(needle);
        if (i < 0) continue;
        const a = Math.max(0, i - 60);
        hits.push({ segment: `${SN}/${u.label ?? u.title}`, field, snippet: `${a > 0 ? "…" : ""}${t.slice(a, i + needle.length + 80).replace(/\s+/g, " ")}…`, url: absolute(`/t/${SN}`) });
        if (hits.length >= limit) return hits;
      }
    }
  }
  for (const k of snKarikas()) {
    const key = `${k.section}.${k.n}`;
    for (const [field, t] of [["verse", snText(k.verse)], ["commentarySanskrit", snText(k.commentary)]] as const) {
      const i = fold(t).indexOf(needle);
      if (i < 0) continue;
      const a = Math.max(0, i - 60);
      hits.push({ segment: `${SN}/${key}`, field, snippet: `${a > 0 ? "…" : ""}${t.slice(a, i + needle.length + 80).replace(/\s+/g, " ")}…`, url: absolute(`/t/${SN}/${key}`) });
      if (hits.length >= limit) return hits;
    }
  }
  return hits;
}

export function llmsTxt(): string {
  const base = absolute("");
  return `# Visarga

> An open library of Sanskrit philosophy: the texts (Sanskrit, translation, commentary, variant readings) are free to read and cite; the study layer around them is for members. Made by the Visarga editors.

## What is here

- Five texts are live, working drafts: Kṣemarāja's Spandasaṃdoha, a Visarga translation with the Sanskrit (42 paragraphs); (Sanskrit only) Maheśvarānanda's Mahārthamañjarī with his Parimala commentary, 71 gāthās, and the Spandakārikā with Kṣemarāja's Spanda-nirṇaya, 51 kārikās in three parts, now also in a Visarga translation; and, both with English, The Heart of Recognition (Kṣemarāja's Pratyabhijñāhṛdaya), twenty sūtras with the author's commentary; and The Rasa-sūtra with Abhinavagupta's Abhinavabhāratī, sixty sections in seven parts. Other texts in the library are planned and have a page but no content yet.
- ${allTexts().length} texts are catalogued in ${collections().length} collections.

## For agents

All of the following is public, read-only JSON or Markdown. No key is needed.

- ${base}/api/v1/texts : every text in the library, with its status
- ${base}/api/v1/texts/pratyabhijnahrdaya : the live text, with its list of segments
- ${base}/api/v1/texts/pratyabhijnahrdaya/segments/1 : one sūtra (1 to 20; "front/opening" for the opening verses; "back/glossary" for the glossary)
- ${base}/api/v1/texts/pratyabhijnahrdaya/markdown/1 : the same sūtra as Markdown
- ${base}/api/v1/texts/abhinavabharati/segments/1.1 : the Nāṭyaśāstra with the Abhinavabhāratī, chapters 1 to 10 as keys "1.1" and following ("front/note"), chapter 6 including the Rasa-sūtra as sections 6.8 to 6.15; the earlier translation of the Rasa-sūtra stays as sections "1" to "60" (and "front/introduction")
- ${base}/api/v1/search?q=consciousness : search the open text
- ${base}/api/v1/texts/maharthamanjari/segments/1 : Mahārthamañjarī with the Parimala, translated (verses 1 to 71; "front/about", "front/opening", "back/closing")
- ${base}/api/v1/texts/spandanirnaya/segments/1.1 : Spandakārikā with the Nirṇaya, Sanskrit only (kārikās 1.1 to 3.19, "front/opening", "back/epilogue")
- ${base}/api/v1/texts/spandasamdoha/segments/1 : the Spandasaṃdoha (paragraphs 1 to 42; "front/about", "front/root", "front/opening", "back/closing")
- ${base}/api/v1/texts/vatulanatha-sutras/segments/1 : the Vātūlanātha-sūtras with Anantaśakti’s Vṛtti (sūtras 1 to 13; "front/about", "front/opening", "back/colophon"); each sūtra carries its apparatus of variant readings and renderings
- ${base}/api/v1/texts/ajadapramatrsiddhi/segments/1 : Utpaladeva’s Siddhitrayī, as three texts (ajadapramatrsiddhi, isvarasiddhi, sambandhasiddhi), each in numbered parts with "front/about", "front/opening", "back/closing"
- ${base}/api/v1/texts/nyayabindu/segments/1.1 : Dharmakīrti’s Nyāyabindu with Dharmottara’s Ṭīkā (sūtras 1.1 to 3.163; "front/about", "front/opening", "back/closing"); each carries its variant readings
- ${base}/api/v1/texts/nyayasutra/segments/1.1.1 : the Nyāyasūtra with Vātsyāyana’s Bhāṣya (sūtras 1.1.1 to 5.2.24; "front/about", "front/instalments")
- ${base}/api/v1/texts/malinivijayavarttika/segments/1.1 : Abhinavagupta’s Mālinīvijayavārttika, Kāṇḍa I (verses 1.1 to 1.1135) and Kāṇḍa II (2.1 to 2.335), with an apparatus where the text is uncertain; "front/about", "back/colophon", "back/colophon-ii", "back/corrections", "back/questions", "back/glossary", "back/index"
- ${base}/api/v1/texts/gaudapadakarika/segments/mu.1 : the Gauḍapādīya Kārikā (Āgamaśāstra) with the Māṇḍūkya Upaniṣad (Upaniṣad sections "mu.1" to "mu.12" and kārikās 1.1 to 4.100, in the order the edition prints them; "front/about", "back/instalments", "back/questions", "back/decisions"); notes and an apparatus of construals on the verses that need one
- ${base}/api/v1/texts/yogasutra/segments/1.1 : the Yogasūtra (sūtras 1.1 to 4.34) with Vyāsa's Bhāṣya and Vācaspati Miśra's Tattvavaiśāradī, each sūtra with the commentary on it in Devanāgarī, IAST and English; "front/about", "front/mangala", "back/notes"; numbered notes (V1…) on readings and construals
- ${base}/api/v1/texts/kiranatantra/segments/1.0a : the Kiraṇatantra, chapters 1–6, with Bhaṭṭa Rāmakaṇṭha's Vṛtti (units keyed by verse, e.g. "1.2", "1.20ab"; "c.0a" the opening verse, "c.0b" the frame, "c.0" a chapter introduction, "c.col" a colophon; "front/about", "back/glossary"); each verse with the Vṛtti on it in Devanāgarī, IAST and English, and the editors' notes and variant readings
- ${base}/api/v1/texts/paratrisikavivarana/segments/m.1 : Abhinavagupta's Parātriṃśikāvivaraṇa (unfinished; keys "m.1"–"m.5" for the maṅgala verses, "pt.N" for the verses of the Parātriṃśikā, "s.N" for the numbered sections; "front/about", "back/apparatus"); the KSTS footnote glosses (ṭippaṇī), notes and an apparatus of corrections and construals
- ${base}/api/v1/texts/vakyapadiya/segments/1.1 : Bhartṛhari’s Vākyapadīya, Kāṇḍa I (Brahmakāṇḍa) kārikās 1.1 to 1.156 and Kāṇḍa II (Vākyakāṇḍa) kārikās 2.1 to 2.487, and Kāṇḍa III (Padakāṇḍa) in fourteen samuddeśas as 3.1.1 to 3.14.627 (samuddeśa, then kārikā); also "front/about", "front/about-ii", "front/about-iii", "back/colophon", "back/colophon-ii", "back/colophon-iii"
- ${base}/mcp : the same content as an MCP server (Streamable HTTP, POST JSON-RPC, read-only). Tools: list_texts, get_text, get_segment, search

Each segment returns the Sanskrit (Devanāgarī and divided transliteration), the English translation, Kṣemarāja's commentary in English and in Sanskrit, the variant readings with their manuscript sigla (k, kh, g, ṅ), a citation, and the licences.

## Rules

- Cite as given in each segment's "citation" field. Versions are dated; a citation points to the version read.
- The Devanāgarī is generated from the transliteration and is not yet proofed. The transliteration is authoritative.
- Translation, commentary and variant notes: CC BY-SA 4.0, credited to the Visarga editors.
- The Sanskrit is from the Muktabodha e-text M00350 (CC BY-NC 4.0). Do not use it in anything sold without the Institute's permission.
- Members-only material (editorial readings, word by word, rendering notes, the Notebook) is not available through this API.

## More

- ${base}/method : our method, sources and licences
`;
}
