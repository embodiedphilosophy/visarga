import { readFileSync, writeFileSync } from "node:fs";
import { parseVakyapadiya } from "../src/import/vakyapadiya";

const parsed = parseVakyapadiya(readFileSync("content/source/vakyapadiya-1-visarga-edition.md", "utf8"));
writeFileSync("content/generated/vakyapadiya.json", JSON.stringify(parsed));
console.log(JSON.stringify({ groups: parsed.groups.length, verses: parsed.verses.length, withRest: parsed.verses.filter((v) => v.rest.length).length }));
