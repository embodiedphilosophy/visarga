import { readFileSync, writeFileSync } from "node:fs";
import { parseMahartha } from "../src/import/mahartha";

const parsed = parseMahartha(readFileSync("content/source/maharthamanjari-visarga-edition.md", "utf8"));
writeFileSync("content/generated/mahartha.json", JSON.stringify(parsed, null, 1) + "\n");
console.log("verses:", parsed.verses.length, "| opening units:", parsed.opening.units.length, "| closing units:", parsed.closing.units.length);
console.log(JSON.stringify(parsed.report));
