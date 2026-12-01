import { readFileSync, writeFileSync } from "node:fs";
import { parseManuscript } from "../src/import/manuscript";

const parsed = parseManuscript(readFileSync("content/source/manuscript.md", "utf8"));
writeFileSync("content/generated/heart-english.json", JSON.stringify(parsed, null, 1) + "\n");
console.log("sūtras:", parsed.sutras.length, "| movements:", parsed.movements.length, "| glossary:", parsed.glossary.length);
console.log("commentary verse blocks per sūtra:", parsed.sutras.map((s) => s.commentary.filter((b) => !Array.isArray(b)).length).join(" "));
