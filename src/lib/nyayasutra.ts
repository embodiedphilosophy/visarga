import path from "node:path";
import { readFileSync } from "node:fs";
import type { NsInstalment, NsPassage, NsUnit, ParsedNs } from "../import/nyayasutra";
import { absolute } from "./site";
import { plain } from "../import/manuscript";

/** The Nyāyasūtra with Vātsyāyana's Bhāṣya in the Visarga translation. One text: each sūtra with the Bhāṣya on it. */
export const NS = "nyayasutra";
export const NS_TITLE = "Nyāyasūtra with Vātsyāyana’s Bhāṣya";

let cache: ParsedNs | null = null;
const data = (): ParsedNs => (cache ??= JSON.parse(readFileSync(path.join(process.cwd(), "content/generated/nyayasutra.json"), "utf8")) as ParsedNs);

/** The about page, without the paragraph on the editors' earlier working drafts (a note on how the translation was made, not on the text). */
export const nsAbout = () => data().about.filter((a) => !/^\*\*Earlier drafts\.\*\*/.test(plain(a.runs)) && !plain(a.runs).startsWith("Earlier drafts."));
export const nsPlan = () => data().plan;
export const nsInstalments = (): NsInstalment[] => data().instalments;
export const nsSutras = (): NsUnit[] => data().sutras;
export const nsSutra = (key: string) => nsSutras().find((s) => s.key === key);
export const nsKeys = () => nsSutras().map((s) => s.key);

export const adhyayaOf = (key: string) => Number(key.split(".")[0]);
export const ahnikaOf = (key: string) => Number(key.split(".")[1]);
export const NS_ADHYAYA = ["", "I", "II", "III", "IV", "V"];
/** Adhyāya and āhnika as the divisions of the reader. */
export const nsDivisions = () => {
  const out: { id: string; adhyaya: number; ahnika: number; keys: string[] }[] = [];
  for (const s of nsSutras()) {
    const a = adhyayaOf(s.key), h = ahnikaOf(s.key);
    const last = out[out.length - 1];
    if (last && last.adhyaya === a && last.ahnika === h) last.keys.push(s.key);
    else out.push({ id: `a${a}h${h}`, adhyaya: a, ahnika: h, keys: [s.key] });
  }
  return out;
};

export const passageTitle = (p: NsPassage) => p.label + (p.pages ? ` · ${p.pages}` : "");

/** All passages that belong with a sūtra, before it and after it. */
export const nsAllPassages = (u: NsUnit) => [...u.before.flatMap((g) => g.passages), ...u.passages];

/** The edition's variant lines as plain remarks. */
export const nsRemarks = (u: NsUnit): string[] => [...u.variants, ...nsAllPassages(u).flatMap((p) => p.variants)].map((v) => v.replace(/\*/g, ""));

export const NS_SIGLA = "J is the Jaisalmer manuscript; C the Calcutta Sanskrit Series edition (Tārānātha and Amarendramohan Tarkatīrtha); T a third witness Thakur’s key does not list (probably Phaṇibhūṣaṇa Tarkavāgīśa’s edition); TC, CJ mean both agree. Each reading is given against Thakur’s printed text.";

export const NS_LICENCE = () => ({
  source: "Gautamīyanyāyadarśana with Bhāṣya of Vātsyāyana, ed. Anantalal Thakur, Nyāyacaturgranthikā vol. I (Indian Council of Philosophical Research, New Delhi, 1997), read by the editors from the printed pages",
  licence: "the edition’s own terms are not yet confirmed",
  translation: "The Visarga editors, CC BY-SA 4.0",
});

export const nsPermalink = (key: string) => absolute(`/t/${NS}/${key}`);
