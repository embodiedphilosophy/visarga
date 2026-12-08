import { readFileSync, writeFileSync } from "node:fs";
import { parseSpanda } from "../src/import/spanda";

const parsed = parseSpanda(readFileSync("content/source/M00163-etext.txt", "utf8"));
writeFileSync(
  "content/generated/spanda.json",
  JSON.stringify(
    {
      source: {
        slug: "muktabodha-m00163",
        title: "Spandakārikā with the Nirṇaya of Kṣemarāja (e-text M00163, rev. 1, 16 December 2013)",
        basedOn: "Kashmir Series of Texts and Studies no. 42, ed. M. K. Shastri (Srinagar, 1925)",
        licence: "CC BY-NC 4.0",
        licenceUrl: "https://creativecommons.org/licenses/by-nc/4.0/",
        commercialCleared: false,
        etextHeader: parsed.header,
      },
      segments: parsed.segments,
      report: parsed.report,
    },
    null,
    1,
  ) + "\n",
);
console.log("segments:", parsed.segments.length, JSON.stringify(parsed.report));
for (const s of parsed.segments.filter((x) => x.kind === "root")) {
  console.log(s.key.padEnd(8), "|", s.verse!.text.slice(0, 50).padEnd(50), "|", String(s.commentary!.text.length).padStart(5), "|", s.commentary!.text.slice(0, 26));
}
