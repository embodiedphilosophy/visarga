import { AlignmentType, Document, Footer, HeadingLevel, Packer, PageNumber, Paragraph, TextRun } from "docx";
import { cite, type Entry } from "./bibliography";
import { HOW_MADE, researchGroups } from "./research";

const SERIF = "Newsreader", SANS = "IBM Plex Sans", INK = "1B1A17", MADDER = "9C3B22", SOFT = "3A3832";
const run = (text: string, o: { font?: string; size?: number; italics?: boolean; bold?: boolean; color?: string } = {}) => new TextRun({ text, font: o.font ?? SERIF, size: o.size ?? 23, italics: o.italics, bold: o.bold, color: o.color ?? INK });

export async function renderResearchDocx(title: string, style: "chicago" | "mla" | "apa", entries: Entry[], leftOut: number, today = new Date()): Promise<Buffer> {
  const groups = researchGroups(entries);
  const n = groups.reduce((t, g) => t + g.entries.length, 0);
  const body: Paragraph[] = [
    new Paragraph({ spacing: { after: 200 }, children: [run("VISARGA · A RESEARCH BIBLIOGRAPHY", { font: SANS, size: 18, bold: true, color: MADDER })] }),
    new Paragraph({ heading: HeadingLevel.TITLE, spacing: { after: 240 }, children: [run(title, { size: 52 })] }),
    new Paragraph({ spacing: { after: 360, line: 280 }, indent: { left: 240 }, border: { left: { style: "single", size: 12, color: MADDER, space: 8 } }, children: [run(HOW_MADE(n, leftOut), { font: SANS, size: 19, color: SOFT })] }),
  ];
  for (const g of groups) {
    body.push(new Paragraph({ heading: HeadingLevel.HEADING_1, spacing: { before: 360, after: 200 }, children: [run(g.heading, { size: 34 })] }));
    for (const e of g.entries) body.push(new Paragraph({ spacing: { before: 100, after: 100, line: 300 }, indent: { left: 480, hanging: 480 }, children: [...cite(e.src, style).map((s) => run(s.t, { italics: s.i })), ...(e.matchedBy === "subject" ? [run(" †", { color: MADDER })] : [])] }));
  }
  return Packer.toBuffer(new Document({
    creator: "Visarga", title,
    sections: [{ properties: { page: { margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } } }, footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [run(`${title} · compiled on Visarga, ${today.toISOString().slice(0, 10)} · `, { font: SANS, size: 16, color: SOFT }), new TextRun({ children: [PageNumber.CURRENT], font: SANS, size: 16, color: SOFT })] })] }) }, children: body }],
  }));
}
