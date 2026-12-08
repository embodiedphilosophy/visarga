/**
 * Verse is set one line to a pāda-pair: a line breaks after each "|" or "।" and after each "||" or "॥" (with the verse
 * number that may sit between a pair of them: "|| 3 ||", "॥ ३ ॥"). Only text that is plainly verse is broken: it must end a
 * verse with a double stroke somewhere, and none of the pieces may be as long as a sentence of prose, so a prose passage
 * that happens to end in "||" stays as one paragraph.
 */
const STROKE = /\s*(\|\||॥)(?:\s*[\d०-९]+[a-z]*\s*(?:\|\||॥))?|\s*[|।]/g;
const LONGEST_PIECE = 170;

export function verseLines(text: string): string {
  if (!/\|\||॥/.test(text)) return text;
  const lines: string[] = [];
  let from = 0;
  for (const m of text.matchAll(STROKE)) {
    const end = m.index! + m[0].length;
    lines.push(text.slice(from, end).trim());
    from = end;
  }
  const rest = text.slice(from).trim();
  if (rest) lines.push(rest);
  if (lines.length < 2 || lines.some((l) => l.length > LONGEST_PIECE)) return text;
  return lines.join("\n");
}
