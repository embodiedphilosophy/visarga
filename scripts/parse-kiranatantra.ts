import { readFileSync, writeFileSync } from "node:fs";
import { parseKiranatantra } from "../src/import/kiranatantra";

const parsed = parseKiranatantra(readFileSync("content/source/kiranatantra-visarga-edition.md", "utf8"));
writeFileSync("content/generated/kiranatantra.json", JSON.stringify(parsed));
const r = parsed.report;
console.log(JSON.stringify({ units: r.units, passages: r.passages, roles: r.roles, variants: r.variants, notes: r.notes, chapters: parsed.chapters.map((c) => c.keys.length), mismatch: r.devanagariMismatch.length, mismatchSample: r.devanagariMismatch.slice(0, 10), unparsed: r.variantsUnparsed, noRoot: r.versesWithoutRoot }));
