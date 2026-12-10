import { readFileSync, writeFileSync } from "node:fs";
import { parseAbhinava, type ParsedAb } from "../src/import/abhinava";

/** One source file for each chapter translated so far. */
const FILES = ["content/source/abhinavabharati-ch1-visarga-edition.md", "content/source/abhinavabharati-ch2-visarga-edition.md", "content/source/abhinavabharati-ch3-visarga-edition.md", "content/source/abhinavabharati-ch4-visarga-edition.md", "content/source/abhinavabharati-ch5-visarga-edition.md", "content/source/abhinavabharati-ch6-visarga-edition.md", "content/source/abhinavabharati-ch7-visarga-edition.md", "content/source/abhinavabharati-ch8-visarga-edition.md", "content/source/abhinavabharati-ch9-visarga-edition.md", "content/source/abhinavabharati-ch10-visarga-edition.md", "content/source/abhinavabharati-ch11-visarga-edition.md"];
const parsed = FILES.map((f) => parseAbhinava(readFileSync(f, "utf8")));
const merged: ParsedAb = {
  chapters: parsed.flatMap((p) => p.chapters),
  report: {
    chapters: parsed.length,
    sections: parsed.reduce((a, p) => a + p.report.sections, 0),
    items: parsed.reduce((a, p) => a + p.report.items, 0),
    bharataBlocks: parsed.reduce((a, p) => a + p.report.bharataBlocks, 0),
    devanagariUnmatched: parsed.flatMap((p) => p.report.devanagariUnmatched),
  },
};
writeFileSync("content/generated/abhinava.json", JSON.stringify(merged, null, 1) + "\n");
console.log(JSON.stringify({ ...merged.report, devanagariUnmatched: merged.report.devanagariUnmatched.length }));
console.log(merged.report.devanagariUnmatched.slice(0, 40).join("\n"));
