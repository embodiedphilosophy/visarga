import { readFileSync, writeFileSync } from "node:fs";
import { parseVatulanatha } from "../src/import/vatulanatha";

const parsed = parseVatulanatha(readFileSync("content/source/vatulanatha-visarga-edition.md", "utf8"));
writeFileSync("content/generated/vatulanatha.json", JSON.stringify(parsed, null, 1) + "\n");
console.log("sūtras:", parsed.sutras.length, "| verses:", parsed.opening.units.length - 2, "| apparatus:", parsed.opening.apparatus.length + parsed.sutras.reduce((a, s) => a + s.apparatus.length, 0), "| corrections:", parsed.corrections.items.length);
console.log(JSON.stringify(parsed.report));
