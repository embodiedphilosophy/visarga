import { readFileSync, writeFileSync } from "node:fs";
import { parseNyayabindu } from "../src/import/nyayabindu";

const parsed = parseNyayabindu(readFileSync("content/source/nyayabindu-visarga-edition.md", "utf8"));
writeFileSync("content/generated/nyayabindu.json", JSON.stringify(parsed, null, 1) + "\n");
console.log(JSON.stringify(parsed.report).slice(0, 1500));
