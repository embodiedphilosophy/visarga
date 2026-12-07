import { readFileSync, writeFileSync } from "node:fs";
import { parseGaudapadiya } from "../src/import/gaudapadiya";

const parsed = parseGaudapadiya(readFileSync("content/source/gaudapadiya-karika-visarga-edition.md", "utf8"));
writeFileSync("content/generated/gaudapadiya-karika.json", JSON.stringify(parsed));
const r = parsed.report;
console.log(JSON.stringify({
  units: r.units, mu: parsed.units.filter((u) => u.key.startsWith("mu.")).length, leads: parsed.units.filter((u) => u.lead).map((u) => u.key),
  apparatus: parsed.units.reduce((a, u) => a + u.apparatus.length, 0), instalments: parsed.instalments.length,
  questions: parsed.instalments.reduce((a, x) => a + x.questions.length, 0), decisions: parsed.decisions.items.length,
  devanagariMismatch: r.devanagariMismatch, lemmasNotFound: r.lemmasNotFound,
}));
