import { readFileSync, writeFileSync } from "node:fs";
import { parseNyayasutra } from "../src/import/nyayasutra";

const parsed = parseNyayasutra(readFileSync("content/source/nyayasutra-bhasya-visarga-edition.md", "utf8"));
writeFileSync("content/generated/nyayasutra.json", JSON.stringify(parsed, null, 1) + "\n");
console.log(JSON.stringify(parsed.report));
