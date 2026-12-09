/** The anthology as a Word document: the same content and order as the Markdown, set in Visarga's type. */
import { AlignmentType, Document, Footer, Packer, PageNumber, Paragraph, TextRun, HeadingLevel, ExternalHyperlink, Table, TableRow, TableCell, WidthType } from "docx";
import { loadPassage, type Passage } from "./passages";
import type { Anthology, Item } from "./anthology";

const SERIF = "Newsreader", DEVA = "Noto Serif Devanagari", SANS = "IBM Plex Sans";
const INK = "1B1A17", MADDER = "9C3B22", SOFT = "3A3832";
const FOOT = "Passages were found by word search and chosen by the reader; none was machine-translated.";
const LICENCE = "Some Sanskrit here is licensed for non-commercial use only and is not cleared for anything sold. Translations are licensed CC BY-SA 4.0. Devanāgarī marked unproofed is the editors' transcription and has not been proofed.";

const p = (text: string, o: { font?: string; size?: number; italics?: boolean; bold?: boolean; color?: string; after?: number; align?: (typeof AlignmentType)[keyof typeof AlignmentType]; indent?: number } = {}) =>
  new Paragraph({ alignment: o.align, spacing: { after: o.after ?? 160, line: 300 }, indent: o.indent ? { left: o.indent } : undefined, children: [new TextRun({ text, font: o.font ?? SERIF, size: o.size ?? 23, italics: o.italics, bold: o.bold, color: o.color ?? INK })] });

export async function renderDocx(a: Pick<Anthology, "title" | "intro" | "query" | "options">, items: Item[], load: (slug: string, key: string) => Passage | null = loadPassage, today = new Date()): Promise<Buffer> {
  const o = a.options;
  const got = items.map((i) => ({ i, p: load(i.textSlug, i.pageKey) })).filter((x): x is { i: Item; p: Passage } => !!x.p);
  const body: (Paragraph | Table)[] = [
    p("VISARGA · AN ANTHOLOGY OF PASSAGES", { font: SANS, size: 18, bold: true, color: MADDER, after: 200 }),
    new Paragraph({ heading: HeadingLevel.TITLE, spacing: { after: 240 }, children: [new TextRun({ text: a.title, font: SERIF, size: 52, color: INK })] }),
  ];
  if (a.intro.trim()) for (const para of a.intro.trim().split(/\n{2,}/)) body.push(p(para, { size: 25 }));
  body.push(p(`${a.query ? `Search: “${a.query}”. ` : ""}${got.length} passage${got.length === 1 ? "" : "s"} chosen.`, { italics: true, color: SOFT, after: 360 }));
  let last = "";
  for (const { i, p: ps } of got) {
    if (ps.slug !== last) { body.push(new Paragraph({ heading: HeadingLevel.HEADING_1, spacing: { before: 360, after: 200 }, children: [new TextRun({ text: i.heading?.trim() || ps.textTitle, font: SERIF, size: 34, color: INK })] })); last = ps.slug; }
    else if (i.heading?.trim()) body.push(new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: 240, after: 120 }, children: [new TextRun({ text: i.heading.trim(), font: SERIF, size: 28, color: INK })] }));
    body.push(p(`${ps.textTitle} · ${ps.label}`.toUpperCase(), { font: SANS, size: 17, bold: true, color: MADDER, after: 100 }));
    if (o.devanagari) for (const l of ps.devanagari) body.push(p(l, { font: DEVA, size: 28, after: 100 }));
    if (o.iast) for (const l of ps.iast) body.push(p(l, { italics: true, size: 24, after: 100 }));
    if (o.translation) {
      if (ps.hasTranslation) for (const l of ps.translation) body.push(p(l));
      else body.push(p("A Visarga translation is in preparation.", { italics: true, color: MADDER }));
    }
    if (o.notes) for (const n of ps.notes) body.push(p(n, { size: 20, color: SOFT, indent: 240, after: 80 }));
    if (i.note?.trim()) body.push(new Paragraph({ spacing: { after: 160 }, indent: { left: 240 }, border: { left: { style: "single", size: 12, color: MADDER, space: 8 } }, children: [new TextRun({ text: i.note.trim(), font: SERIF, size: 22, color: INK })] }));
    body.push(new Paragraph({ spacing: { after: 280 }, children: [
      new TextRun({ text: `${ps.citation}${o.citeVersions ? ` (${ps.version})` : ""} `, font: SANS, size: 16, color: SOFT }),
      new ExternalHyperlink({ link: ps.url, children: [new TextRun({ text: ps.url, font: SANS, size: 16, color: "2E3F7F" })] }),
    ] }));
  }
  const texts = [...new Map(got.map(({ p: x }) => [x.slug, x])).values()];
  body.push(new Paragraph({ heading: HeadingLevel.HEADING_1, spacing: { before: 400, after: 200 }, children: [new TextRun({ text: "Sources, versions and licences", font: SERIF, size: 34 })] }));
  const cell = (t: string, bold = false) => new TableCell({ width: { size: 50, type: WidthType.PERCENTAGE }, children: [p(t, { font: SANS, size: 19, bold, after: 60 })] });
  body.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [new TableRow({ children: [cell("Text", true), cell("Version", true)] }), ...texts.map((x) => new TableRow({ children: [cell(x.textTitle), cell(x.version)] }))] }));
  body.push(p(LICENCE, { size: 20, color: SOFT }), p(FOOT, { size: 20, color: SOFT, italics: true }));
  if (got.some(({ p: x }) => x.unproofed)) body.push(p("Some Devanāgarī here is unproofed.", { size: 20, italics: true, color: SOFT }));
  if (o.bibtex) {
    body.push(new Paragraph({ heading: HeadingLevel.HEADING_1, spacing: { before: 400, after: 200 }, children: [new TextRun({ text: "BibTeX", font: SERIF, size: 34 })] }));
    for (const x of texts) for (const line of x.bibtex.split("\n")) body.push(new Paragraph({ spacing: { after: 0 }, children: [new TextRun({ text: line, font: "Courier New", size: 18 })] }));
  }
  const doc = new Document({
    creator: "Visarga", title: a.title,
    sections: [{
      properties: { page: { margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } } },
      footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: `${a.title} · compiled on Visarga, ${today.toISOString().slice(0, 10)} · `, font: SANS, size: 16, color: SOFT }), new TextRun({ children: [PageNumber.CURRENT], font: SANS, size: 16, color: SOFT })] })] }) },
      children: body,
    }],
  });
  return Packer.toBuffer(doc);
}
