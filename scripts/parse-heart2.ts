import { readFileSync, writeFileSync } from "node:fs";
import { parseHeart2 } from "../src/import/heart2";

const parsed = parseHeart2(readFileSync("content/source/heart-second-edition.md", "utf8"));
writeFileSync("content/generated/heart-second.json", JSON.stringify(parsed, null, 1) + "\n");
console.log(JSON.stringify(parsed.report));
console.log(parsed.parts.map((p) => `${p.n}:${p.title} ${p.first}-${p.last}`).join(" | "));
