import { AlignmentType, Document, Footer, HeadingLevel, Packer, PageNumber, Paragraph, TextRun } from "docx";
import { arrange, BIB_FOOT, cite, type Bibliography, type Entry } from "./bibliography";
import { metaOf } from "../components/reader/models";

const SERIF = "Newsreader", SANS = "IBM Plex Sans", INK = "1B1A17", MADDER = "9C3B22", SOFT = "3A3832";
const run = (text: string, o: { font?: string; size?: number; italics?: boolean; bold?: boolean; color?: string } = {}) => new TextRun({ text, font: o.font ?? SERIF, size: o.size ?? 23, italics: o.italics, bold: o.bold, color: o.color ?? INK });

export async function renderBibDocx(b: Pick<Bibliography, "title" | "intro" | "style" | "arrangement" | "options">, entries: Entry[], today = new Date()): Promise<Buffer> {
  const groups = arrange(b, entries);
  const n = groups.reduce((t, g) => t + g.entries.length, 0);
  const body: Paragraph[] = [
    new Paragraph({ spacing: { after: 200 }, children: [run("VISARGA · AN ANNOTATED BIBLIOGRAPHY", { font: SANS, size: 18, bold: true, color: MADDER })] }),
    new Paragraph({ heading: HeadingLevel.TITLE, spacing: { after: 240 }, children: [run(b.title, { size: 52 })] }),
  ];
  if (b.intro.trim()) for (const t of b.intro.trim().split(/\n{2,}/)) body.push(new Paragraph({ spacing: { after: 160, line: 300 }, children: [run(t, { size: 25 })] }));
  body.push(new Paragraph({ spacing: { after: 360 }, children: [run(`${n} source${n === 1 ? "" : "s"} · ${b.style === "mla" ? "MLA" : b.style === "apa" ? "APA" : "Chicago"} style`, { italics: true, color: SOFT })] }));
  for (const g of groups) {
    if (g.heading) body.push(new Paragraph({ heading: HeadingLevel.HEADING_1, spacing: { before: 360, after: 200 }, children: [run(g.heading, { size: 34 })] }));
    for (const e of g.entries) {
      body.push(new Paragraph({ spacing: { before: 120, after: 80, line: 300 }, indent: { left: 480, hanging: 480 }, children: [...cite(e.src, b.style).map((s) => run(s.t, { italics: s.i })), ...(e.mine ? [run(" (entered by the reader)", { italics: true, color: SOFT, size: 20 })] : [])] }));
      if (e.annotation.trim()) for (const t of e.annotation.trim().split(/\n{2,}/)) body.push(new Paragraph({ spacing: { after: 100, line: 300 }, indent: { left: 480 }, children: [run(t)] }));
      if (b.options.showBearsOn && e.linked.length) body.push(new Paragraph({ spacing: { after: 160 }, indent: { left: 480 }, children: [run("Bears on: ", { font: SANS, size: 18, bold: true, color: MADDER }), run(e.linked.map((l) => metaOf(l.slug)?.title ?? l.slug).join("; "), { font: SANS, size: 18, color: SOFT })] }));
    }
  }
  body.push(new Paragraph({ spacing: { before: 400 }, children: [run(BIB_FOOT, { size: 20, italics: true, color: SOFT })] }));
  const doc = new Document({
    creator: "Visarga", title: b.title,
    sections: [{ properties: { page: { margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } } }, footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [run(`${b.title} · compiled on Visarga, ${today.toISOString().slice(0, 10)} · `, { font: SANS, size: 16, color: SOFT }), new TextRun({ children: [PageNumber.CURRENT], font: SANS, size: 16, color: SOFT })] })] }) }, children: body }],
  });
  return Packer.toBuffer(doc);
}
