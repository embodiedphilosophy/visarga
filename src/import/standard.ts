/**
 * The generic importer for a translator's manuscript in the standard layout (docs/text-layout, section 5;
 * template in public/templates). It reads divisions and units, their fields, and the front and back
 * matter, and keeps the translator's words unchanged: emphasis becomes runs and nothing else changes.
 */
import { isVerse, plain, runs, type Block, type Para } from "./manuscript";

export interface StdSection { heading: string; level: 2 | 3; blocks: Block[] }
export interface StdDivision { n: number; title: string; from: number; to: number; description: Para[] }
export interface StdUnit {
  n: number;
  division: number;
  /** IAST as written, divided into pāda with " / ". */
  transliteration: string;
  rendering: Para;
  reading: Para[];
  loci: Para | null;
  commentary: Block[];
  notes: Para[];
}
export interface StdText {
  title: string;
  unit: string;
  front: StdSection[];
  divisions: StdDivision[];
  /** Material inside Part One that is not a numbered division (an opening, closing verses). */
  extra: StdSection[];
  units: StdUnit[];
  back: StdSection[];
  corrections: Block[];
}

const FIELDS = ["Transliteration", "Rendering", "Reading", "Loci", "Commentary", "Notes"] as const;
type Field = (typeof FIELDS)[number];

const block = (line: string): Block => (line.startsWith("[verse] ") ? { verse: splitVerse(line.slice(8)) } : runs(line));
function splitVerse(s: string): Para[] {
  return s.split(" / ").map((l) => runs(l.trim())).filter((p) => p.length > 0);
}

export function parseStandard(md: string, unit = "Sūtra"): StdText {
  const lines = md.replace(/\r/g, "").split("\n");
  const title = /^# (.+)$/.exec(lines[0] ?? "")?.[1]?.replace(/\s+[—-]\s+Edition.*$/i, "").trim() ?? "";
  if (!title) throw new Error("Manuscript: the first line must be the title as a level-1 heading");

  const front: StdSection[] = [];
  const back: StdSection[] = [];
  const extra: StdSection[] = [];
  const divisions: StdDivision[] = [];
  const units: StdUnit[] = [];
  const corrections: Block[] = [];

  type Where = "front" | "units" | "back" | "corrections" | "other";
  let where: Where = "other";
  let section: StdSection | null = null;
  let division: StdDivision | null = null;
  let current: { n: number; fields: Record<Field, string[]> } | null = null;
  let field: Field | null = null;
  const unitRe = new RegExp(`^### ${unit} (\\d+)\\s*$`);

  const closeUnit = () => {
    if (!current) return;
    const f = current.fields;
    const one = (k: Field) => f[k].join(" ").trim();
    if (!one("Transliteration") || !one("Rendering")) throw new Error(`Manuscript: ${unit} ${current.n} needs a Transliteration and a Rendering`);
    units.push({
      n: current.n,
      division: division?.n ?? 0,
      transliteration: one("Transliteration"),
      rendering: runs(one("Rendering")),
      reading: f.Reading.map(runs),
      loci: one("Loci") ? runs(one("Loci")) : null,
      commentary: f.Commentary.map(block),
      notes: f.Notes.map(runs),
    });
    current = null;
    field = null;
  };
  const closeSection = () => {
    if (!section) return;
    (where === "front" ? front : where === "back" ? back : extra).push(section);
    section = null;
  };

  for (const raw of lines.slice(1)) {
    const l = raw.trim();
    const h1 = /^# (.+)$/.exec(l);
    if (h1) {
      closeUnit(); closeSection();
      const t = h1[1];
      where = /^Front matter/.test(t) ? "front" : /^Part One/.test(t) ? "units" : /^(After the text|Reference)/.test(t) ? "back" : /^Corrections/.test(t) ? "corrections" : "other";
      division = division; // a new top-level part keeps the numbering
      continue;
    }
    const h2 = /^## (.+)$/.exec(l);
    if (h2) {
      closeUnit(); closeSection();
      if (where === "units") {
        const m = new RegExp(`^(.*?)\\s*\\((?:${unit}s?|[^)]*?)\\s+(\\d+)\\s*[–-]\\s*(\\d+)\\)$`).exec(h2[1]);
        if (m) {
          division = { n: divisions.length + 1, title: m[1].trim(), from: Number(m[2]), to: Number(m[3]), description: [] };
          divisions.push(division);
          continue;
        }
        section = { heading: h2[1], level: 2, blocks: [] };
        division = division; // not a division
        continue;
      }
      section = { heading: h2[1], level: 2, blocks: [] };
      continue;
    }
    const h3 = /^### (.+)$/.exec(l);
    if (h3 && where !== "units") {
      closeSection();
      section = { heading: h3[1], level: 3, blocks: [] };
      continue;
    }
    if (where === "units") {
      const u = unitRe.exec(l);
      if (u) {
        closeUnit(); closeSection();
        current = { n: Number(u[1]), fields: Object.fromEntries(FIELDS.map((k) => [k, [] as string[]])) as Record<Field, string[]> };
        continue;
      }
      if (current) {
        const f = /^\*\*(Transliteration|Rendering|Reading|Loci|Commentary|Notes):\*\*\s*(.*)$/.exec(l);
        if (f) {
          field = f[1] as Field;
          if (f[2]) current.fields[field].push(f[2]);
        } else if (field && l) current.fields[field].push(l);
        continue;
      }
      if (!l) continue;
      if (section) { section.blocks.push(block(l)); continue; }
      if (division) { division.description.push(runs(l)); continue; }
      continue;
    }
    if (!l) continue;
    if (where === "corrections") { corrections.push(block(l)); continue; }
    if (section) section.blocks.push(block(l));
  }
  closeUnit(); closeSection();

  return { title, unit, front, divisions, extra, units, back, corrections };
}

/** A one-line description of what a parse found, for the editor's report. */
export const describeParse = (t: StdText) =>
  `${t.units.length} ${t.unit.toLowerCase()}s in ${t.divisions.length} division${t.divisions.length === 1 ? "" : "s"}; ${t.front.length} front-matter and ${t.back.length} back-matter sections`;

export { plain, isVerse };
