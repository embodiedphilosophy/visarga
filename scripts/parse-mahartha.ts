import { readFileSync, writeFileSync } from "node:fs";
import { parseMahartha } from "../src/import/mahartha";

const parsed = parseMahartha(readFileSync("content/source/M00035-etext.txt", "utf8"));
writeFileSync(
  "content/generated/mahartha.json",
  JSON.stringify(
    {
      source: {
        slug: "muktabodha-m00035",
        title: "Mahārthamañjarī with the Parimala commentary (e-text M00035, rev. 0, 2 August 2006)",
        basedOn: "Trivandrum Sanskrit Series no. 66, ed. Gaṇapati Śāstrī (Trivandrum, 1919)",
        licence: "CC BY-NC 4.0",
        licenceUrl: "https://creativecommons.org/licenses/by-nc/4.0/",
        commercialCleared: false,
        etextHeader: parsed.header,
      },
      segments: parsed.segments,
    },
    null,
    1,
  ) + "\n",
);
console.log("segments:", parsed.segments.length, JSON.stringify(parsed.report));
for (const s of parsed.segments.filter((x) => x.kind === "root")) {
  console.log(String(s.n).padStart(2), "|", s.introduction!.text.slice(0, 38).padEnd(38), "|", s.verse!.text.slice(0, 52).padEnd(52), "|", s.commentary!.text.length);
}
