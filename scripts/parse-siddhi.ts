import { readFileSync, writeFileSync } from "node:fs";
import { parseSiddhi } from "../src/import/siddhi";

const parsed = parseSiddhi(readFileSync("content/source/siddhitrayi-visarga-edition.md", "utf8"));
writeFileSync("content/generated/siddhitrayi.json", JSON.stringify(parsed, null, 1) + "\n");
console.log(JSON.stringify(parsed.report));
console.log(parsed.texts.map((t) => `${t.slug}: ${t.items.map((i) => i.label).join(", ")} | front ${t.front?.label} | back ${t.back.map((b) => b.label).join(", ")}`).join("\n"));
