import { readFileSync, writeFileSync } from "node:fs";
import { parseVakyapadiya } from "../src/import/vakyapadiya";

/** One source file per kāṇḍa; each becomes content/generated/vakyapadiya-<k>.json. */
const KANDAS = [1, 2, 3];
for (const k of KANDAS) {
  const parsed = parseVakyapadiya(readFileSync(`content/source/vakyapadiya-${k}-visarga-edition.md`, "utf8"), k);
  writeFileSync(`content/generated/vakyapadiya-${k}.json`, JSON.stringify(parsed));
  console.log(JSON.stringify({ kanda: k, groups: parsed.groups.length, verses: parsed.verses.length, withRest: parsed.verses.filter((v) => v.rest.length).length }));
}
