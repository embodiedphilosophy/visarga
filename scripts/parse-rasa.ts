import { readFileSync, writeFileSync } from "node:fs";
import { parseRasa } from "../src/import/rasa";

const parsed = parseRasa(readFileSync("content/source/rasa-sutra-abhinavabharati.txt", "utf8"));
writeFileSync("content/generated/rasa.json", JSON.stringify(parsed, null, 1) + "\n");
console.log("parts:", parsed.parts.length, "front:", parsed.front.map((f) => `${f.heading || "(untitled)"}[${f.paragraphs.length}]`).join(" | "));
console.log("sections:", parsed.sections.length, JSON.stringify(parsed.report));
const s = parsed.sections;
console.log("per-section paragraphs (deva/iast/en/notes) odd cases:");
for (const x of s) if (x.devanagari.length !== x.iast.length || x.translation.length === 0) console.log(" §" + x.n, x.devanagari.length, x.iast.length, x.translation.length, x.notes.length);
console.log("repaired sections:", s.filter((x) => x.devanagariRepaired).length, "of", s.length);
