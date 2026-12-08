/**
 * Importer for "The Rasa-sūtra with Abhinavagupta's Abhinavabhāratī", the general editor's working
 * translation (November 2026) of the rasa-sūtra section of Nāṭyaśāstra 6 (pp. 620–680 of the
 * printed edition; the commentary on vv. 32–33 is still in preparation).
 *
 * The source is a PDF printed from a web page. Its text layer is good except for the Devanāgarī,
 * where spaces creep into the middle of words. The transliteration beside it has the right word
 * divisions, so the Devanāgarī is repaired only when it agrees with the transliteration letter for
 * letter; otherwise it is left as extracted and the section is reported.
 */
import Sanscript from "@indic-transliteration/sanscript";

export interface RasaSection {
  n: number;
  part: number;
  title: string;
  /** Printed page(s) of the edition, e.g. "pp. 621–623". */
  pages: string;
  devanagari: string[];
  iast: string[];
  /** The English translation: paragraphs (list items keep their numbers). */
  translation: string[];
  /** The editor's short notes. */
  notes: string[];
  /** For each note, how many translation paragraphs came before it: the paragraph it belongs to is that number minus one. */
  noteAfter: number[];
  /** True if the Devanāgarī was checked against the transliteration and its spacing repaired. */
  devanagariRepaired: boolean;
}

/** Bharata's own prose, quoted at the head of a part, with its translation. */
export interface BharataBlock {
  label: string;
  devanagari: string;
  iast: string;
  translation: string;
  notes: string[];
  devanagariRepaired: boolean;
}

export interface ParsedRasa {
  parts: { n: number; title: string; pages: string; sections: [number, number]; description: string; bharata: BharataBlock | null }[];
  /** Front matter: the note on the translation and the introduction, as paragraphs under headings. */
  front: { heading: string; paragraphs: string[] }[];
  sections: RasaSection[];
  report: {
    /** Sections whose Devanāgarī could not be checked against the transliteration. */
    devanagariUnverified: number[];
    /** Number of spaces removed from or added to the Devanāgarī in repaired sections. */
    spacesChanged: number;
    /** Sections where the Devanāgarī and transliteration paragraphs did not line up. */
    paragraphsMerged: number[];
    /** Paragraphs rejoined across a page break. */
    pageBreakMerges: number;
  };
}

const DEVA = /[ऀ-ॿ]/;
const ind = (l: string) => l.length - l.trimStart().length;
const FOOTER = /^\s*T\s*H\s*E\s*R\s*A\s*S\s*A\s*-\s*S\s*Ū\s*T\s*R\s*A\b/;
const RUNHEAD = /^\s*A\s*B\s*H\s*I\s*N\s*A\s*V?\s*A?\s*[A-Z]?.*·\s*P\s*P\s*\./;
const PARTHEAD = /^\s*PA\s*R\s*T\s+[A-Z ]+·\s*P\s*P\./;
/** The Bharata block headings are letter-spaced in the PDF; their clean forms, keyed without spaces. */
const BHARATA_LABELS: Record<string, string> = {
  "BHARATA·NĀṬYAŚĀSTRA6,PROSEAFTERV.31·P.620": "Bharata · Nāṭyaśāstra 6, prose after v. 31 · p. 620",
  "BHARATA·NĀṬYAŚĀSTRA6,PROSEAFTERTHESŪTRA(PP.677–680)": "Bharata · Nāṭyaśāstra 6, prose after the sūtra (pp. 677–680)",
};
const squash = (s: string) => s.replace(/\s+/g, " ").trim();

/** Letters of Devanāgarī (vowels, consonants, signs), excluding danda, digits, avagraha and punctuation. */
const isLetter = (ch: string) => /[ऀ-ॣ]/.test(ch) && ch !== "ऽ";

function lettersOf(s: string) {
  return [...s].filter(isLetter).join("");
}

/** Where the last repair attempt failed (for diagnostics). */
export const lastFailure: { word: string; around: string } = { word: "", around: "" };
const fail = (w: string, target: string, pos: number) => {
  lastFailure.word = w;
  lastFailure.around = target.slice(Math.max(0, pos - 8), pos + 14);
  return null;
};

const MATRA: Record<string, string> = { अ: "", आ: "ा", इ: "ि", ई: "ी", उ: "ु", ऊ: "ू", ऋ: "ृ", ए: "े", ऐ: "ै", ओ: "ो", औ: "ौ" };

/**
 * Repair the spacing of a Devanāgarī text using its transliteration. The Devanāgarī must agree with
 * the transliteration letter for letter; at a junction between a word ending in a consonant and a
 * word beginning with a vowel it may be written joined (हेतुमभिधाय) or apart (चित् इति), and both are
 * accepted. Returns null when the two disagree.
 */
export function repairDevanagari(deva: string, iast: string): { text: string; changed: number } | null {
  const words = iast
    .replace(/[“”‘’"'\[\]()—–\-|?!:;,.]/g, (c) => (c === "-" ? "" : " "))
    .split(/\s+/)
    .filter((w) => /[a-zA-Zāīūṛṝḷṃḥṅñṭḍṇśṣ]/.test(w))
    .map((w) => lettersOf(Sanscript.t(w, "iast", "devanagari")))
    .filter(Boolean);

  const skeleton = [...lettersOf(deva)];
  const target = skeleton.join("");
  // Walk the words, recording after how many letters a space belongs.
  const bounds = new Set<number>();
  let pos = 0;
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const next = words[i + 1];
    const junction = next !== undefined && w.endsWith("्") && MATRA[next[0]] !== undefined;
    if (junction && target.startsWith(w, pos)) {
      // Written apart: the word keeps its virama and a space follows.
      pos += [...w].length;
      bounds.add(pos);
    } else if (junction && target.startsWith(w.slice(0, -1), pos)) {
      // Written joined: the next word's first vowel becomes a sign on this consonant; no space.
      pos += [...w].length - 1;
      const sign = MATRA[next[0]];
      if (sign) {
        if (!target.startsWith(sign, pos)) return fail(w, target, pos);
        pos += [...sign].length;
      }
      words[i + 1] = next.slice(1);
    } else {
      if (!target.startsWith(w, pos)) return fail(w, target, pos);
      pos += [...w].length;
      if (i < words.length - 1) bounds.add(pos);
    }
  }
  if (pos !== [...target].length) return null;

  // Rebuild: remove spaces that sit between two letters, then insert them at the word boundaries.
  const chars = [...deva];
  const out: string[] = [];
  let letters = 0;
  let changed = 0;
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (ch === " ") {
      const prev = chars[i - 1];
      const nextCh = chars[i + 1];
      if (prev && nextCh && isLetter(prev) && isLetter(nextCh)) {
        if (!bounds.has(letters)) changed++;
        continue;
      }
      out.push(ch);
      continue;
    }
    out.push(ch);
    if (isLetter(ch)) {
      letters++;
      const nextCh = chars.slice(i + 1).find((c) => c !== " ");
      if (bounds.has(letters) && nextCh && isLetter(nextCh)) {
        out.push(" ");
        if (chars[i + 1] !== " ") changed++;
      }
    }
  }
  return { text: out.join("").replace(/ {2,}/g, " ").trim(), changed };
}

/** Join wrapped lines: a hyphen that ends a line keeps its hyphen and joins without a space. */
const joinIast = (lines: string[]) => lines.map((l) => l.trim()).reduce((a, l) => (a.endsWith("-") ? a + l : a ? `${a} ${l}` : l), "");
const joinEn = (lines: string[]) => squash(lines.join(" "));

export function parseRasa(source: string): ParsedRasa {
  const L = source.replace(/\r|\f/g, "").split("\n");
  const keep = (l: string) => !FOOTER.test(l) && !RUNHEAD.test(l) && !PARTHEAD.test(l);

  // Contents: the seven parts.
  const parts: ParsedRasa["parts"] = [];
  for (let i = 0; i < Math.min(L.length, 120); i++) {
    if (/^\s*PA\s*R\s*T\s+[A-Z ]+$/.test(L[i])) {
      let j = i + 1;
      while (!L[j].trim()) j++;
      const title = squash(L[j]);
      let k = j + 1;
      while (!L[k].trim()) k++;
      const m = /pp\.\s*(\d+)–(\d+)\s*·\s*§(\d+)–§(\d+)/.exec(L[k]);
      if (m) parts.push({ n: parts.length + 1, title, pages: `pp. ${m[1]}–${m[2]}`, sections: [Number(m[3]), Number(m[4])], description: "", bharata: null });
    }
  }
  if (parts.length !== 7) throw new Error(`Rasa: expected 7 parts in the contents, found ${parts.length}`);
  const partOf = (n: number) => parts.find((p) => n >= p.sections[0] && n <= p.sections[1])!.n;

  // Front matter: from "A Note on the Translation" to the first running header of Part One.
  const noteAt = L.findIndex((l, i) => i > 40 && l.trim() === "A Note on the Translation");
  const firstSection = L.findIndex((l) => /^\s*§1 · /.test(l));
  const partHeadAt = L.map((l, i) => (i > 120 && PARTHEAD.test(l) ? i : -1)).filter((i) => i >= 0);
  if (partHeadAt.length !== 7) throw new Error(`Rasa: expected 7 part headings in the body, found ${partHeadAt.length}`);
  const BHARATA = /^\s*B\s*H\s*A\s*R\s*A\s*T\s*A\s*·\s*N/;
  const front: ParsedRasa["front"] = [];
  {
    let cur: { heading: string; paragraphs: string[] } | null = null;
    let buf: string[] = [];
    const flush = () => {
      if (cur && buf.length) cur.paragraphs.push(joinEn(buf));
      buf = [];
    };
    for (const l of L.slice(noteAt, partHeadAt[0]).filter(keep)) {
      if (ind(l) === 1 && l.trim() && !/[.,;:?”)]$/.test(l.trim()) && l.trim().length < 70 && buf.length === 0) {
        // A short unpunctuated line at the start of a paragraph is a heading.
        flush();
        cur = { heading: l.trim(), paragraphs: [] };
        front.push(cur);
        continue;
      }
      if (!l.trim()) {
        flush();
        continue;
      }
      if (!cur) {
        cur = { heading: "", paragraphs: [] };
        front.push(cur);
      }
      buf.push(l);
    }
    flush();
  }

  // Each part opens with its title, a short description and, for Parts One and Seven, Bharata's text.
  const titleKey = (x: string) => x.replace(/\s+/g, "");
  parts.forEach((part, k) => {
    const from = partHeadAt[k] + 1;
    const stop = (i: number) => RUNHEAD.test(L[i]) || /^\s*§\d+ · /.test(L[i]) || BHARATA.test(L[i]);
    let to = from;
    while (to < L.length && !stop(to)) to++;
    const region = L.slice(from, to).filter(keep).map((l) => l.trim()).filter(Boolean);
    const joined = squash(region.join(" "));
    // The title (as in the contents) comes first; what follows is the description.
    let rest = joined;
    const tk = titleKey(part.title);
    let acc = "";
    let used = 0;
    for (const ln of region) {
      if (titleKey(acc + ln) === tk.slice(0, titleKey(acc + ln).length) && titleKey(acc + ln).length <= tk.length) {
        acc += ln;
        used++;
        if (titleKey(acc) === tk) break;
      } else break;
    }
    rest = squash(region.slice(used).join(" "));
    part.description = rest;
    if (BHARATA.test(L[to] ?? "")) {
      const key = L[to].replace(/\s+/g, "");
      const label = BHARATA_LABELS[key] ?? "Bharata · Nāṭyaśāstra 6";
      let end = to + 1;
      while (end < L.length && !RUNHEAD.test(L[end]) && !/^\s*§\d+ · /.test(L[end])) end++;
      const bparas: string[][] = [];
      let cur: string[] = [];
      for (const l of L.slice(to + 1, end).filter(keep)) {
        if (!l.trim()) {
          if (cur.length) bparas.push(cur);
          cur = [];
        } else {
          // A note starts on its own line, even without a blank line before it.
          if (l.trim().startsWith("Note:") && cur.length && !cur[0].startsWith("Note:")) {
            bparas.push(cur);
            cur = [];
          }
          cur.push(l.trim());
        }
      }
      if (cur.length) bparas.push(cur);
      const bnotes = bparas.filter((b) => b[0].startsWith("Note:")).map((b) => squash(b.join(" ")).replace(/^Note:\s*/, ""));
      for (let q = bparas.length - 1; q >= 0; q--) if (bparas[q][0].startsWith("Note:")) bparas.splice(q, 1);
      const dev = bparas.filter((b) => DEVA.test(b[0])).map((b) => squash(b.join(" "))).join(" ");
      const rest2 = bparas.filter((b) => !DEVA.test(b[0]));
      const iastP = rest2.filter((b) => /[|]\s*$/.test(b[b.length - 1]));
      const en = rest2.filter((b) => !/[|]\s*$/.test(b[b.length - 1]));
      const iastText = joinIast(iastP.flat());
      const fixed = repairDevanagari(dev, iastText);
      part.bharata = {
        label,
        devanagari: fixed ? fixed.text : dev,
        iast: iastText,
        translation: squash(en.flat().join(" ")),
        notes: bnotes,
        devanagariRepaired: !!fixed,
      };
    }
  });

  // Sections.
  const heads: { at: number; n: number; title: string; pages: string; bodyFrom: number }[] = [];
  for (let i = firstSection; i < L.length; i++) {
    const m = /^\s*§(\d+) · (.*)$/.exec(L[i]);
    if (!m) continue;
    let text = m[2].trim();
    let j = i;
    while (!/\)$/.test(text)) {
      j++;
      text += (text.endsWith("–") ? "" : " ") + L[j].trim();
    }
    const pm = /^(.*?)\s*\((pp?\.\s*[\d–]+)\)$/.exec(text);
    if (!pm) throw new Error(`Rasa: cannot read the heading of §${m[1]}: ${text}`);
    heads.push({ at: i, n: Number(m[1]), title: pm[1].trim(), pages: pm[2], bodyFrom: j + 1 });
  }
  if (heads.length !== 60 || heads.some((h, i) => h.n !== i + 1)) throw new Error(`Rasa: expected sections §1–§60 in order, found ${heads.length}`);

  const report: ParsedRasa["report"] = { devanagariUnverified: [], spacesChanged: 0, paragraphsMerged: [], pageBreakMerges: 0 };
  const sections: RasaSection[] = heads.map((h, idx) => {
    const nextSection = idx + 1 < heads.length ? heads[idx + 1].at : L.length;
    const nextPart = partHeadAt.find((x) => x > h.at);
    const end = nextPart !== undefined && nextPart < nextSection ? nextPart : nextSection;
    const body = L.slice(h.bodyFrom, end);
    // Paragraphs: split at blank lines, except that a paragraph interrupted by a page break and not
    // yet ended is rejoined.
    const paras: { kind: "deva" | "iast" | "note" | "en"; lines: string[]; afterBreak: boolean }[] = [];
    let cur: string[] = [];
    let sawBreak = false;
    let lastWasBreak = false;
    const flush = () => {
      if (!cur.length) return;
      const first = cur[0];
      const kind = DEVA.test(first) ? "deva" : /^\s{4,5}Note:/.test(first) ? "note" : ind(first) >= 5 ? "iast" : "en";
      paras.push({ kind, lines: cur, afterBreak: lastWasBreak });
      cur = [];
      lastWasBreak = false;
    };
    for (const l of body) {
      if (!keep(l)) {
        flush();
        sawBreak = true;
        lastWasBreak = true;
        continue;
      }
      if (!l.trim()) {
        flush();
        continue;
      }
      // Note continuation lines (four spaces) belong to the open note.
      if (cur.length && /^\s{4,5}Note:/.test(cur[0]) && ind(l) >= 4 && ind(l) <= 5) {
        cur.push(l);
        continue;
      }
      if (cur.length && !DEVA.test(l) !== !DEVA.test(cur[0])) flush();
      // A note begins on its own line even when no blank line separates it from the translation.
      if (cur.length && /^\s{4,5}Note:/.test(l) && !/^\s{4,5}Note:/.test(cur[0])) flush();
      cur.push(l);
    }
    flush();
    void sawBreak;

    const section: RasaSection = {
      n: h.n, part: partOf(h.n), title: h.title, pages: h.pages,
      devanagari: [], iast: [], translation: [], notes: [], noteAfter: [], devanagariRepaired: false,
    };
    // A paragraph interrupted by a page break is rejoined when its first half does not end a sentence
    // (English) or a verse (Devanāgarī, transliteration).
    const ends: Record<string, RegExp> = { en: /[.?!”’)\]:;]$/, deva: /[।॥]$/, iast: /[|।॥]$/ };
    const merged: { kind: string; lines: string[] }[] = [];
    for (const p of paras) {
      const last = merged[merged.length - 1];
      if (last && p.afterBreak && last.kind === p.kind && ends[p.kind] && !ends[p.kind].test(last.lines[last.lines.length - 1].trim())) {
        last.lines.push(...p.lines);
        report.pageBreakMerges++;
      } else merged.push({ kind: p.kind, lines: [...p.lines] });
    }
    for (const p of merged) {
      if (p.kind === "deva") section.devanagari.push(squash(p.lines.join(" ")));
      else if (p.kind === "iast") section.iast.push(joinIast(p.lines));
      else if (p.kind === "note") { section.notes.push(joinEn(p.lines).replace(/^Note:\s*/, "")); section.noteAfter.push(section.translation.length); }
      else section.translation.push(joinEn(p.lines));
    }

    // Check and repair the Devanāgarī against the transliteration. When the paragraphs do not line up
    // (the layout splits one and not the other), compare the whole section and keep one paragraph.
    const aligned = section.devanagari.length === section.iast.length;
    const pairs: [string, string][] = aligned
      ? section.devanagari.map((d, i) => [d, section.iast[i]])
      : [[section.devanagari.join(" "), section.iast.join(" ")]];
    const fixed = pairs.map(([d, i]) => repairDevanagari(d, i));
    if (fixed.length > 0 && fixed.every((f) => f !== null)) {
      section.devanagari = fixed.map((f) => f!.text);
      section.devanagariRepaired = true;
      report.spacesChanged += fixed.reduce((a, f) => a + f!.changed, 0);
      if (!aligned) report.paragraphsMerged.push(h.n);
    } else report.devanagariUnverified.push(h.n);
    return section;
  });

  return { parts, front, sections, report };
}
