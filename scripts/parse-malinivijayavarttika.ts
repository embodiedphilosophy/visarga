import { readFileSync, writeFileSync } from "node:fs";
import { parseMalinivijayavarttika } from "../src/import/malinivijayavarttika";

const parsed = parseMalinivijayavarttika(readFileSync("content/source/malinivijayavarttika-1-visarga-edition.md", "utf8"));
writeFileSync("content/generated/malinivijayavarttika-1.json", JSON.stringify(parsed));
const r = parsed.report;
console.log(JSON.stringify({
  divisions: parsed.divisions.length, sections: parsed.divisions.reduce((a, d) => a + d.sections.length, 0), verses: r.verses,
  apparatus: parsed.divisions.flatMap((d) => d.sections.flatMap((s) => s.verses)).reduce((a, v) => a + v.apparatus.length, 0),
  corrections: parsed.corrections.items.length, questions: parsed.questions.length,
  devanagariMismatch: r.devanagariMismatch.length, lemmasNotFound: r.lemmasNotFound, correctionsNotFound: r.correctionsNotFound.length,
}));
console.log("deva mismatches:", r.devanagariMismatch.slice(0, 40).join(" "));
console.log("corrections not found:", r.correctionsNotFound.slice(0, 20).join(" | "));
