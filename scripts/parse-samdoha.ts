import { readFileSync, writeFileSync } from "node:fs";
import { parseSamdoha } from "../src/import/samdoha";

const parsed = parseSamdoha(readFileSync("content/source/spandasamdoha-visarga-edition.md", "utf8"));
writeFileSync("content/generated/samdoha.json", JSON.stringify(parsed, null, 1) + "\n");
console.log("sections:", parsed.sections.map((s) => `§${s.n}:${s.units.length}`).join(" "), "| closing units:", parsed.closing.units.length);
console.log(JSON.stringify(parsed.report));
