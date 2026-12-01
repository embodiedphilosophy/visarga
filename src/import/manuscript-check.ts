/**
 * A check a translator's manuscript must pass before it is imported (docs/text-layout, section 5).
 * It reports problems; it never changes the file.
 */
export interface Issue { line: number; message: string }

const FIELDS = ["Transliteration", "Rendering", "Reading", "Loci", "Commentary", "Notes"];
const NAMES = /\b(Tarka|Jacob|Kyle)\b|Embodied Philosophy/;

export function checkManuscript(md: string, unit = "Sūtra"): Issue[] {
  const issues: Issue[] = [];
  const lines = md.replace(/\r/g, "").split("\n");
  const add = (line: number, message: string) => issues.push({ line: line + 1, message });

  if (!/^# .+/.test(lines[0] ?? "")) add(0, "The first line must be the title as a level-1 heading: “# <Title> — Edition <x> manuscript”.");
  const h1 = lines.map((l, i) => [l, i] as const).filter(([l]) => /^# /.test(l)).map(([l]) => l);
  if (!h1.some((l) => /^# Front matter/.test(l))) add(0, "Missing the “# Front matter” section.");
  if (!h1.some((l) => /^# Part One/.test(l))) add(0, "Missing the “# Part One · …” section that holds the segments.");

  let expected = 1;
  let current: { n: number; line: number; fields: Set<string> } | null = null;
  const close = () => {
    if (!current) return;
    for (const need of ["Transliteration", "Rendering"]) if (!current.fields.has(need)) add(current.line, `${unit} ${current.n} has no **${need}:** field.`);
  };
  let inUnits = false;
  const unitRe = new RegExp(`^### ${unit} (\\d+)\\s*$`);

  lines.forEach((l, i) => {
    if (/^# /.test(l)) inUnits = /^# Part One/.test(l);
    // Front and back matter may name the editors; the text itself, which is published, may not.
    if (inUnits && NAMES.test(l)) add(i, "Names a person or organisation that must not appear on the public site.");
    const u = unitRe.exec(l);
    if (u) {
      close();
      const n = Number(u[1]);
      if (n !== expected) add(i, `${unit} ${n} is out of order: expected ${unit} ${expected}.`);
      expected = n + 1;
      current = { n, line: i, fields: new Set() };
      return;
    }
    if (/^### /.test(l) && /^### (Sūtra|Kārikā|Gāthā|Section) /.test(l)) add(i, `Unit headings must read “### ${unit} <number>”.`);
    const f = /^\*\*([^*:]+):\*\*/.exec(l.trim());
    if (f && current) {
      // A bold run-in of several words inside a commentary is not a field; a single word that is not one is a slip.
      if (!FIELDS.includes(f[1])) { if (!/\s/.test(f[1])) add(i, `Unknown field “${f[1]}”. Allowed: ${FIELDS.join(", ")}.`); }
      else if (current.fields.has(f[1])) add(i, `${unit} ${current.n} repeats the ${f[1]} field.`);
      else current.fields.add(f[1]);
    }
  });
  close();
  if (expected === 1) add(0, `No “### ${unit} <number>” headings were found.`);
  return issues;
}
