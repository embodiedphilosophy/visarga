import type { ReactNode } from "react";
import type { StdText, StdSection } from "../../import/standard";
import { isVerse } from "../../import/manuscript";
import { toDevanagari } from "../../lib/heart";
import { bibtex, citation, pathOf } from "../../lib/cite";
import { Blocks, Rich } from "../RichText";
import type { MarginNote, Meta, PageModel, Toc, TocGroup } from "./types";

/** Pages for a text published from an upload, built from its parsed manuscript (the standard layout). */

const slugify = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "section";
/** Title and copyright pages name the editors and the publisher: not published as pages. */
const HIDDEN = /^(title page|copyright page)$/i;

function keyed(sections: StdSection[], prefix: "front" | "back"): { key: string; s: StdSection }[] {
  const seen = new Set<string>();
  return sections
    .filter((s) => !HIDDEN.test(s.heading))
    .map((s) => {
      let k = `${prefix}/${slugify(s.heading)}`;
      for (let i = 2; seen.has(k); i++) k = `${prefix}/${slugify(s.heading)}-${i}`;
      seen.add(k);
      return { key: k, s };
    });
}

export function stdKeys(std: StdText): string[] {
  return [...keyed(std.front, "front").map((x) => x.key), ...std.units.map((u) => String(u.n)), ...keyed([...std.extra, ...std.back], "back").map((x) => x.key)];
}

export function stdMeta(slug: string, std: StdText, version: string, base?: string, draft = false): Meta {
  const front = keyed(std.front, "front");
  const back = keyed([...std.extra, ...std.back], "back");
  const groups: TocGroup[] =
    std.divisions.length > 0
      ? std.divisions.map((d) => ({
          id: `d${d.n}`, label: d.title, range: `${d.from}–${d.to}`,
          items: std.units.filter((u) => u.division === d.n).map((u) => ({ key: String(u.n), label: `${std.unit} ${u.n}`, n: String(u.n) })),
        }))
      : [{ id: "all", label: "", items: std.units.map((u) => ({ key: String(u.n), label: `${std.unit} ${u.n}`, n: String(u.n) })) }];
  const toc: Toc = { front: front.map((x) => ({ key: x.key, label: x.s.heading })), groups, back: back.map((x) => ({ key: x.key, label: x.s.heading })) };
  const keys = stdKeys(std);
  const title = std.title;
  return {
    slug, base, draft, title, unit: std.unit, hasTranslation: true, version, toc, keys,
    sourceLines: <>Sanskrit as given by the editors, with its source credited in the front matter.</>,
    licenceLines: <>Translation, commentary and notes: the Visarga editors, CC BY-SA 4.0.</>,
    position: (k) => (/^\d+$/.test(k) ? `${std.unit} ${k} of ${std.units.length}` : [...toc.front, ...toc.back].find((i) => i.key === k)?.label ?? k),
  };
}

const sectionBody = (s: StdSection): ReactNode =>
  s.blocks.map((b, i) => (isVerse(b) ? <Blocks key={i} blocks={[b]} /> : <p key={i} className="commentary-p"><Rich p={b} /></p>));

export function stdPage(slug: string, std: StdText, meta: Meta, key: string): PageModel | null {
  const cite = (unit: string) =>
    citation({ title: meta.title, version: meta.version, unit, key, translated: true, slug, path: pathOf(slug, key) });
  if (key.startsWith("front/") || key.startsWith("back/")) {
    const list = key.startsWith("front/") ? keyed(std.front, "front") : keyed([...std.extra, ...std.back], "back");
    const hit = list.find((x) => x.key === key);
    if (!hit) return null;
    return { kind: "matter", meta, key, eyebrow: key.startsWith("front/") ? "Front matter" : "After the text", title: hit.s.heading, body: sectionBody(hit.s), citation: cite(hit.s.heading) };
  }
  const n = Number(key);
  const u = Number.isInteger(n) ? std.units.find((x) => x.n === n) : undefined;
  if (!u) return null;
  const d = std.divisions.find((x) => x.n === u.division);
  const clean = u.transliteration.replace(/\s*\/\s*/g, " ").replace(/-/g, "");
  const deva = `${toDevanagari(clean)} ॥ ${[...String(u.n)].map((c) => "०१२३४५६७८९"[Number(c)]).join("")} ॥`;
  const notes: MarginNote[] = u.notes.map((p, i) => ({ n: i + 1, text: p.map((r) => r.t).join(""), items: [{ list: false, runs: p }], wide: p.map((r) => r.t).join("").length > 380 }));
  return {
    kind: "segment", meta, key, referenceLabel: `${std.unit} ${u.n}`,
    referenceMore: [...(d ? [d.title] : []), meta.version],
    division: d ? { id: `d${d.n}`, eyebrow: `${std.unit}s ${d.from}–${d.to}`, title: d.title, description: d.description.length ? <>{d.description.map((p, i) => <span key={i}>{i > 0 && <br />}<Rich p={p} /></span>)}</> : undefined } : undefined,
    firstInDivision: !!d && d.from === u.n,
    source: { devanagari: [deva], iast: u.transliteration.split(/\s*\/\s*/), unproofed: true },
    translation: [<Rich key="r" p={u.rendering} />],
    notesByParagraph: notes.length ? { 0: notes } : {}, notes,
    commentary: {
      english: u.commentary.length ? u.commentary.map((b, i) => (isVerse(b) ? <Blocks key={i} blocks={[b]} /> : <p key={i}><Rich p={b} /></p>)) : null,
      sanskrit: null, label: "Commentary",
    },
    apparatus: { variants: [], parallels: u.loci ? <Rich p={u.loci} /> : null, notes: [], sigla: null },
    study: { any: u.reading.length > 0, reading: u.reading },
    citation: cite(std.unit.toLowerCase()),
    bibtex: bibtex({ title: meta.title, version: meta.version, unit: std.unit.toLowerCase(), key, slug, path: pathOf(slug, key) }),
    permalink: pathOf(slug, key),
  };
}
