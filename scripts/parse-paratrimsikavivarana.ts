import { readFileSync, writeFileSync } from "node:fs";
import { parsePt } from "../src/import/paratrimsikavivarana";

const parsed = parsePt(readFileSync("content/source/paratrimsikavivarana-visarga-edition.md", "utf8"));
writeFileSync("content/generated/paratrimsikavivarana.json", JSON.stringify(parsed));
const r = parsed.report;
console.log(JSON.stringify({
  units: r.units, instalments: parsed.instalments.map((x) => `${x.id}:${x.keys.length}`).join(" "), entries: parsed.entries.length,
  tippani: parsed.units.filter((u) => u.tippani.length).length, notes: parsed.units.filter((u) => u.notes.length).length,
  devanagariMismatch: r.devanagariMismatch, unattached: r.entriesUnattached.length, unattachedIds: r.entriesUnattached.slice(0, 12), noApparatus: r.instalmentsWithoutApparatus,
}));
