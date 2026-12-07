/**
 * Search across every text. Sanskrit is matched the way a reader means it: without diacritics, hyphens or
 * word divisions ("svatantra" finds svatantrā and svatantratā; "sakticakra" finds śakti-cakra), and a
 * query typed in Devanāgarī is transliterated first. Themes are curated sets of terms.
 * Members' material (the editorial readings) is in the index but only ever returned to members.
 */
import path from "node:path";
import { readFileSync } from "node:fs";
import Sanscript from "@indic-transliteration/sanscript";
import { plain } from "../import/manuscript";
import { publicLoci, publicNotes } from "./public-text";
import { sutras } from "./heart";
import { rasaSections } from "./rasa";
import { abSections } from "./abhinava";
import { MM, mmParimala, mmVerses } from "./mahartha";
import { secondSutra } from "./heart2";
import { SIDDHI, siddhiItems, siddhiHeading } from "./siddhi";
import { NB, nbSutras } from "./nyayabindu";
import { NS, nsAllPassages, nsSutras } from "./nyayasutra";
import { VK, vkVerses } from "./vakyapadiya";
import { MVV, mvvVerses } from "./malinivijayavarttika";
import { GK, gkUnits } from "./gaudapadiya";
import { YS, ysNote, ysUnits } from "./yogasutra";
import { PT, ptUnits } from "./paratrimsikavivarana";
import { KT, ktUnits } from "./kiranatantra";
import { sdParas, sdRoot } from "./samdoha";
import { VN, vnSutras } from "./vatulanatha";
import { nnVerses } from "./nirnaya";
import { LIVE_SLUGS, pageKeys } from "./keys";
import { absolute } from "./site";
import { metaOf } from "../components/reader/models";
import { snKarikas, text as st } from "./spanda";

export type Field = "sanskrit" | "translation" | "commentary" | "commentary-sanskrit" | "notes" | "reading";
export const FIELD_LABEL: Record<Field, string> = {
  sanskrit: "Sanskrit", translation: "Translation", commentary: "Commentary", "commentary-sanskrit": "Commentary (Sanskrit)", notes: "Notes", reading: "Editorial reading",
};

/* ── Folding ────────────────────────────────────────────────────────── */

const SPECIAL: Record<string, string> = { ṛ: "r", ṝ: "r", ḷ: "l", ḹ: "l", ṅ: "n", ñ: "n", ṇ: "n", ṭ: "t", ḍ: "d", ś: "s", ṣ: "s", ḥ: "h", ṃ: "m", ṁ: "m", ā: "a", ī: "i", ū: "u" };

/** Lowercase, no diacritics, no hyphens, avagrahas, dandas or spaces between letters. Returns the folded text and, for each folded character, where it came from. */
export function foldWithMap(s: string): { folded: string; map: number[] } {
  let folded = "";
  const map: number[] = [];
  for (let i = 0; i < s.length; i++) {
    const ch = s[i].normalize("NFC").toLowerCase();
    let out = SPECIAL[ch] ?? ch;
    if (out.length === 1 && /[̀-ͯ]/.test(out)) continue;
    out = out.normalize("NFD").replace(/[̀-ͯ]/g, "");
    out = out.replace(/[^a-z0-9ऀ-ॿ]/g, "");
    for (const c of out) { folded += c; map.push(i); }
  }
  return { folded, map };
}
export const fold = (s: string) => foldWithMap(s).folded;

const DEVA = /[ऀ-ॿ]/;
/** A query in Devanāgarī becomes IAST first. */
export const toIast = (q: string) => (DEVA.test(q) ? Sanscript.t(q, "devanagari", "iast") : q);

/* ── Themes ─────────────────────────────────────────────────────────── */

export interface Theme { slug: string; name: string; blurb: string; terms: string[]; english: string[] }
let themes: Theme[] | null = null;
export const allThemes = (): Theme[] => (themes ??= JSON.parse(readFileSync(path.join(process.cwd(), "content/themes/themes.json"), "utf8")) as Theme[]);
export const themeBySlug = (slug: string) => allThemes().find((t) => t.slug === slug);
/** Themes whose name, slug or any term the query matches exactly (after folding). */
export function themesFor(q: string): Theme[] {
  const f = fold(toIast(q));
  if (f.length < 2) return [];
  return allThemes().filter((t) => [t.slug, t.name, ...t.terms, ...t.english].some((x) => fold(x) === f));
}

/* ── The index ──────────────────────────────────────────────────────── */

export interface Doc {
  slug: string; title: string; key: string; label: string; url: string; field: Field; text: string; folded: string; map: number[];
}
let index: Doc[] | null = null;

function build(): Doc[] {
  const docs: Doc[] = [];
  const add = (slug: string, key: string, field: Field, text: string | undefined) => {
    const t = (text ?? "").replace(/\s+/g, " ").trim();
    if (!t) return;
    const meta = metaOf(slug)!;
    const { folded, map } = foldWithMap(t);
    docs.push({ slug, title: meta.title, key, label: meta.position(key).replace(/ of \d+$/, ""), url: absolute(`/t/${slug}/${key}`), field, text: t, folded, map });
  };

  for (const s of sutras()) {
    const k = String(s.n);
    add("pratyabhijnahrdaya", k, "sanskrit", s.iast);
    add("pratyabhijnahrdaya", k, "translation", plain(s.rendering));
    add("pratyabhijnahrdaya", k, "commentary", s.commentary.map((b) => (Array.isArray(b) ? plain(b) : b.verse.map(plain).join(" "))).join(" "));
    add("pratyabhijnahrdaya", k, "commentary-sanskrit", s.commentarySanskrit ?? "");
    add("pratyabhijnahrdaya", k, "notes", [plain(publicLoci(s.loci)), ...(secondSutra(s.n)?.notes.map((n) => `${plain(n.term)} ${plain(n.text)}`) ?? [])].join(" "));
    add("pratyabhijnahrdaya", k, "reading", s.reading.map(plain).join(" "));
  }
  for (const s of abSections()) {
    add("abhinavabharati", s.key, "sanskrit", `${s.title} ${[...s.bharata.flatMap((b) => b.iast), ...s.items.flatMap((x) => x.iast)].join(" ")}`);
    add("abhinavabharati", s.key, "translation", [...s.intro.map(plain), ...s.bharata.flatMap((b) => b.en.map(plain)), ...s.items.flatMap((x) => x.en.map(plain))].join(" "));
    add("abhinavabharati", s.key, "notes", [...s.bharata.flatMap((b) => b.notes.map(plain)), ...s.items.flatMap((x) => x.notes.map(plain))].join(" "));
  }
  for (const s of rasaSections()) {
    const k = String(s.n);
    add("abhinavabharati", k, "sanskrit", `${s.title} ${s.iast.join(" ")}`);
    add("abhinavabharati", k, "translation", s.translation.join(" "));
    add("abhinavabharati", k, "notes", publicNotes(s.notes, s.noteAfter).map((n) => n.text).join(" "));
  }
  for (const v of mmVerses()) {
    const k = String(v.n);
    const par = mmParimala(v.n).units;
    add(MM, k, "sanskrit", `${v.sanskrit.iast} ${v.prakrit?.iast ?? ""}`);
    add(MM, k, "translation", plain(v.translation));
    add(MM, k, "notes", v.notes.map(plain).join(" "));
    add(MM, k, "commentary", par.map((u) => `${plain(u.translation)} ${u.notes.map(plain).join(" ")}`).join(" "));
    add(MM, k, "commentary-sanskrit", par.map((u) => u.text.iast).join(" "));
  }
  const root = sdRoot();
  add("spandasamdoha", "front/root", "sanskrit", root.iast);
  add("spandasamdoha", "front/root", "translation", plain(root.translation));
  for (const u of sdParas()) {
    const k = String(u.n);
    add("spandasamdoha", k, "sanskrit", u.iast);
    add("spandasamdoha", k, "translation", u.translation.map(plain).join(" "));
    add("spandasamdoha", k, "notes", u.notes.flat().map((n) => plain(n.runs)).join(" "));
  }
  for (const u of nsSutras()) {
    const k = u.key;
    const ps = nsAllPassages(u);
    add(NS, k, "sanskrit", u.verse.iast.join(" "));
    add(NS, k, "translation", plain(u.verse.en));
    add(NS, k, "commentary", ps.flatMap((p) => p.chunks.flatMap((c) => c.en.map(plain))).join(" "));
    add(NS, k, "commentary-sanskrit", ps.flatMap((p) => p.chunks.flatMap((c) => c.iast)).join(" "));
    add(NS, k, "notes", [...u.notes.map(plain), ...ps.flatMap((p) => p.notes.map(plain))].join(" "));
  }
  for (const v of vkVerses()) {
    const k = v.key;
    add(VK, k, "sanskrit", v.iast.join(" "));
    add(VK, k, "translation", plain(v.english));
    add(VK, k, "notes", v.rest.map((r) => (r.lines ? r.lines.join(" ") : plain(r.runs!))).join(" "));
  }
  for (const u of gkUnits()) {
    add(GK, u.key, "sanskrit", [u.lead?.iast, u.iast, u.colophon?.iast].filter(Boolean).join(" "));
    add(GK, u.key, "translation", [u.lead?.english, u.english, u.colophon?.english].filter(Boolean).map((e) => plain(e!)).join(" "));
    add(GK, u.key, "notes", u.notes.map((n) => plain(n.runs)).join(" "));
  }
  for (const u of ysUnits()) {
    const blocks = [...u.before, ...u.blocks, ...u.more.flatMap((m) => m.blocks)];
    add(YS, u.key, "sanskrit", [u.sutra.iast, ...blocks.map((b) => b.iast)].join(" "));
    add(YS, u.key, "translation", [plain(u.sutra.en), ...blocks.flatMap((b) => b.en.map(plain))].join(" "));
    add(YS, u.key, "notes", u.noteIds.map((id) => ysNote(id)).filter(Boolean).map((n) => plain(n!.note)).join(" "));
  }
  for (const u of ktUnits()) {
    add(KT, u.key, "sanskrit", u.passages.map((p) => p.iast).join(" "));
    add(KT, u.key, "translation", u.passages.map((p) => p.english.map(plain).join(" ")).join(" "));
    add(KT, u.key, "notes", u.passages.flatMap((p) => p.notes).map(plain).join(" "));
  }
  for (const u of ptUnits()) {
    add(PT, u.key, "sanskrit", u.iast.join(" "));
    add(PT, u.key, "translation", u.english.map((e) => plain(e.runs)).join(" "));
    add(PT, u.key, "notes", [...u.tippani, ...u.notes].map(plain).join(" "));
  }
  for (const v of mvvVerses()) {
    add(MVV, v.key, "sanskrit", v.iast);
    add(MVV, v.key, "translation", plain(v.english));
    add(MVV, v.key, "notes", v.notes.map((n) => plain(n.runs)).join(" "));
  }
  for (const u of nbSutras()) {
    const k = u.key!;
    add(NB, k, "sanskrit", u.verses.map((v) => v.iast.join(" ")).join(" "));
    add(NB, k, "translation", u.verses.map((v) => plain(v.en)).join(" "));
    add(NB, k, "commentary", u.passages.flatMap((p) => p.en.map(plain)).join(" "));
    add(NB, k, "commentary-sanskrit", u.passages.map((p) => p.iast.join(" ")).join(" "));
    add(NB, k, "notes", [...u.notes.map(plain), ...u.passages.flatMap((p) => p.notes.map(plain))].join(" "));
  }
  for (const slug of SIDDHI) {
    for (const it of siddhiItems(slug)) {
      const k = String(it.key);
      add(slug, k, "sanskrit", [...it.verses.map((v) => v.iast.join(" ")), ...it.prose.map((x) => x.iast), ...it.vrtti.map((x) => x.iast)].join(" "));
      add(slug, k, "translation", [...it.verses.map((v) => plain(v.en)), ...it.prose.flatMap((x) => x.en.map(plain))].join(" "));
      add(slug, k, "commentary", it.vrtti.flatMap((x) => x.en.map(plain)).join(" "));
      add(slug, k, "notes", `${siddhiHeading(it)} ${it.notes.join(" ")}`);
    }
  }
  for (const x of vnSutras()) {
    const k = String(x.n);
    add(VN, k, "sanskrit", `${x.sutra.iast} ${x.title}`);
    add(VN, k, "translation", plain(x.sutra.english));
    add(VN, k, "commentary", [...(x.lead ? [x.lead] : []), ...x.vrtti].map((u) => plain(u.english)).join(" "));
    add(VN, k, "commentary-sanskrit", [...(x.lead ? [x.lead] : []), ...x.vrtti].map((u) => u.iast).join(" "));
    add(VN, k, "notes", x.notes.map((n) => plain(n.runs)).join(" "));
  }
  for (const [ref, v] of nnVerses()) {
    const e = snKarikas().find((x) => `${x.section}.${x.n}` === ref);
    add("spandanirnaya", ref, "sanskrit", v.verse.iast);
    add("spandanirnaya", ref, "translation", v.translation.map(plain).join(" "));
    add("spandanirnaya", ref, "notes", v.notes.map(plain).join(" "));
    const units = [...(v.lead?.units ?? []), ...(v.commentary?.units ?? [])];
    add("spandanirnaya", ref, "commentary", units.map((u) => `${u.translation.map(plain).join(" ")} ${u.extras.map((x) => (x.kind === "quote" ? "" : plain(x.runs))).join(" ")}`).join(" "));
    add("spandanirnaya", ref, "commentary-sanskrit", units.map((u) => u.iast).join(" ") || st(e?.commentary));
  }
  return docs;
}
export const searchIndex = (): Doc[] => (index ??= build());

/* ── Query and results ──────────────────────────────────────────────── */

export interface Hit { field: Field; before: string; hit: string; after: string }
export interface Result { slug: string; title: string; key: string; label: string; url: string; score: number; fields: Field[]; hits: Hit[] }
export interface Query { raw: string; phrases: string[]; tokens: string[]; theme: Theme | null }

/** "svatantra vimarsa", a quoted phrase, or theme:vibration. */
export function parseQuery(raw: string): Query {
  const q = raw.trim();
  const tm = /^theme:([a-z-]+)$/i.exec(q);
  if (tm) {
    const theme = themeBySlug(tm[1].toLowerCase()) ?? null;
    return { raw: q, phrases: [], tokens: theme ? [...theme.terms, ...theme.english].map(fold).filter((x) => x.length >= 2) : [], theme };
  }
  const phrases: string[] = [];
  const rest = toIast(q).replace(/"([^"]+)"/g, (_m, p: string) => { phrases.push(fold(p)); return " "; });
  const tokens = rest.split(/\s+/).map(fold).filter((x) => x.length >= 2);
  return { raw: q, phrases: phrases.filter((p) => p.length >= 2), tokens, theme: null };
}

const WEIGHT: Record<Field, number> = { sanskrit: 5, translation: 4, "commentary-sanskrit": 2.5, commentary: 2, notes: 1.5, reading: 1.5 };

function occurrences(hay: string, needle: string): number[] {
  const out: number[] = [];
  for (let i = hay.indexOf(needle); i >= 0 && out.length < 50; i = hay.indexOf(needle, i + needle.length)) out.push(i);
  return out;
}

export interface Options { text?: string; field?: Field; includeMembers: boolean; limit?: number }

export function search(raw: string, opt: Options): { query: Query; total: number; results: Result[] } {
  const query = parseQuery(raw);
  const terms = query.theme ? query.tokens : [];
  const mustAll = query.theme ? [] : query.tokens;
  if (!query.phrases.length && !query.tokens.length) return { query, total: 0, results: [] };

  const byPage = new Map<string, Result>();
  for (const d of searchIndex()) {
    if (opt.text && d.slug !== opt.text) continue;
    if (opt.field && d.field !== opt.field) continue;
    if (d.field === "reading" && !opt.includeMembers) continue;
    // a document matches when it holds every phrase and every plain token; a theme matches on any of its terms
    const hitsAt: { at: number; len: number }[] = [];
    let ok = true;
    for (const p of query.phrases) { const o = occurrences(d.folded, p); if (!o.length) { ok = false; break; } o.forEach((at) => hitsAt.push({ at, len: p.length })); }
    if (ok) for (const t of mustAll) { const o = occurrences(d.folded, t); if (!o.length) { ok = false; break; } o.forEach((at) => hitsAt.push({ at, len: t.length })); }
    if (ok && terms.length) {
      for (const t of terms) occurrences(d.folded, t).forEach((at) => hitsAt.push({ at, len: t.length }));
      ok = hitsAt.length > 0;
    }
    if (!ok || hitsAt.length === 0) continue;
    hitsAt.sort((a, b) => a.at - b.at);
    const first = hitsAt[0];
    const from = d.map[first.at];
    const to = d.map[Math.min(first.at + first.len - 1, d.map.length - 1)] + 1;
    const s0 = Math.max(0, from - 90);
    const hit: Hit = { field: d.field, before: (s0 > 0 ? "…" : "") + d.text.slice(s0, from), hit: d.text.slice(from, to), after: d.text.slice(to, to + 110) + (to + 110 < d.text.length ? "…" : "") };
    const id = `${d.slug}/${d.key}`;
    const r = byPage.get(id) ?? { slug: d.slug, title: d.title, key: d.key, label: d.label, url: d.url, score: 0, fields: [], hits: [] };
    r.score += WEIGHT[d.field] * (1 + Math.log2(hitsAt.length));
    if (!r.fields.includes(d.field)) r.fields.push(d.field);
    r.hits.push(hit);
    byPage.set(id, r);
  }
  const all = [...byPage.values()].sort((a, b) => b.score - a.score || a.title.localeCompare(b.title) || a.key.localeCompare(b.key, "en", { numeric: true }));
  return { query, total: all.length, results: all.slice(0, opt.limit ?? 60) };
}

/** The texts a search can be limited to. */
export const searchableTexts = () => LIVE_SLUGS.filter((s) => pageKeys(s).length > 0).map((slug) => ({ slug, title: metaOf(slug)!.title }));
