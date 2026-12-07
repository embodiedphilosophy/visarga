import { readFileSync, writeFileSync } from "node:fs";
import { parseYogasutra } from "../src/import/yogasutra";

const parsed = parseYogasutra(
  readFileSync("content/source/yogasutra-1-visarga-edition.md", "utf8"),
  readFileSync("content/source/yogasutra-2-visarga-edition.md", "utf8"),
);
writeFileSync("content/generated/yogasutra.json", JSON.stringify(parsed));
const r = parsed.report;
console.log(JSON.stringify({
  units: r.units, blocks: r.blocks, sections: parsed.sections.length, notes: parsed.notes.length, missingNotes: parsed.missingNotes.length,
  more: parsed.units.filter((u) => u.more.length).map((u) => u.key), leads: parsed.units.filter((u) => u.lead).length,
  devanagariMismatch: r.devanagariMismatch.length, mismatchSample: r.devanagariMismatch.slice(0, 15), dropped: r.droppedParagraphs.map((d) => d.slice(0, 60)),
}));
