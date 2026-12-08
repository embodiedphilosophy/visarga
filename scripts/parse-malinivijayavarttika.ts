import { readFileSync, writeFileSync } from "node:fs";
import { parseMalinivijayavarttika, parseMvvHub } from "../src/import/malinivijayavarttika";

for (const kanda of [1, 2] as const) {
  const parsed = parseMalinivijayavarttika(readFileSync(`content/source/malinivijayavarttika-${kanda}-visarga-edition.md`, "utf8"), kanda);
  writeFileSync(`content/generated/malinivijayavarttika-${kanda}.json`, JSON.stringify(parsed));
  const r = parsed.report;
  console.log(JSON.stringify({
    kanda, divisions: parsed.divisions.length, sections: parsed.divisions.reduce((a, d) => a + d.sections.length, 0), verses: r.verses,
    apparatus: parsed.divisions.flatMap((d) => d.sections.flatMap((s) => s.verses)).reduce((a, v) => a + v.apparatus.length, 0),
    corrections: parsed.corrections.items.length, questions: parsed.questions.length,
    devanagariMismatch: r.devanagariMismatch, lemmasNotFound: r.lemmasNotFound, correctionsNotFound: r.correctionsNotFound,
  }));
}
const hub = parseMvvHub(readFileSync("content/source/malinivijayavarttika-hub-visarga-edition.md", "utf8"));
writeFileSync("content/generated/malinivijayavarttika-hub.json", JSON.stringify(hub));
console.log(JSON.stringify({ intro: hub.intro.length, layout: hub.layout.length, witnesses: hub.witnesses.rows.length, conventions: hub.witnesses.conventions.length, outline: hub.outline.map((g) => g.items.length), corrections: hub.corrections.items.length, questionGroups: hub.questions.groups.map((g) => g.items.length), glossary: hub.glossary.rows.length, index: hub.index.groups.map((g) => g.items.length) }));
