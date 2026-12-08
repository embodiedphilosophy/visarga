import { readFileSync, writeFileSync } from "node:fs";
import { parseEtext, gapsBySegment } from "../src/import/sanskrit";

const source = readFileSync("content/source/M00350-etext.txt", "utf8");
const parsed = parseEtext(source);
writeFileSync(
  "content/generated/sanskrit.json",
  JSON.stringify(
    {
      source: {
        slug: "muktabodha-m00350",
        title: "Pratyabhijñāhṛdaya, text and commentary (e-text M00350, rev. 0, 26 June 2016)",
        basedOn: "Kashmir Series of Texts and Studies vol. 3, ed. J. C. Chatterji (Srinagar, 1911)",
        licence: "CC BY-NC 4.0",
        licenceUrl: "https://creativecommons.org/licenses/by-nc/4.0/",
        commercialCleared: false,
        etextHeader: parsed.header,
        etextFooter: parsed.footer,
      },
      corrections: parsed.corrections,
      gapCount: parsed.gapCount,
      segments: parsed.segments,
    },
    null,
    1,
  ) + "\n",
);
console.log("segments:", parsed.segments.length, "gaps:", parsed.gapCount);
console.log(gapsBySegment(parsed));
