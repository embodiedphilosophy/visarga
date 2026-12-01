import { readFileSync, writeFileSync } from "node:fs";
import { parseNirnaya } from "../src/import/nirnaya";

const parsed = parseNirnaya(readFileSync("content/source/spandanirnaya-visarga-edition.md", "utf8"));
writeFileSync("content/generated/nirnaya.json", JSON.stringify(parsed, null, 1) + "\n");
console.log("instalments:", parsed.instalments.length, "sections:", parsed.sections.length, JSON.stringify(parsed.report));
