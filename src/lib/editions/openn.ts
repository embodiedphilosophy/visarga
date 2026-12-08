/**
 * Penn Libraries' OPenn (Ms. Coll. 390 and Ms. Indic): reading one TEI manuscript description into a witness record.
 * Images are public domain and metadata is CC BY 4.0 (University of Pennsylvania Libraries). Only addresses are kept.
 */
import { fold } from "../fold";
import type { Leaf } from "./iiif";

export const OPENN = "https://openn.library.upenn.edu/Data/0002";

export interface PennRecord {
  path: string; shelfmark: string; title: string; vernacular: string | null; language: string | null; script: string | null;
  material: string | null; folios: number | null; dateText: string | null; dateFrom: number | null; dateTo: number | null;
  summary: string | null; leaves: Leaf[]; source: string;
}

const decode = (s: string) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim().normalize("NFC");
const one = (xml: string, re: RegExp) => { const m = re.exec(xml); return m ? decode(m[1].replace(/<[^>]+>/g, "")) : null; };
const DEVA = /[ऀ-ॿ]/;

export function parsePennTei(xml: string, path: string): PennRecord | null {
  const shelfmark = one(xml, /<idno type="call-number">([^<]*)<\/idno>/);
  const msItem = /<msItem[^>]*>([\s\S]*?)<\/msItem>/.exec(xml)?.[1] ?? "";
  const title = one(msItem, /<title>([^<]*)<\/title>/)?.replace(/[.\s]+$/, "") ?? null;
  if (!shelfmark || !title) return null;
  const vernacular = one(msItem, /<title type="vernacular">([^<]*)<\/title>/);
  const lang = one(xml, /<textLang[^>]*>([^<]*)<\/textLang>/);
  const extent = one(xml, /<extent>([\s\S]*?)<\/extent>/) ?? "";
  const folios = /\((\d+) leaves?\)/.exec(extent)?.[1] ?? /\b(\d+) leaves?\b/.exec(extent)?.[1] ?? null;
  const material = one(xml, /<support>\s*<p>([^<]*)<\/p>/);
  const origDate = one(xml, /<origDate[^>]*>([^<]*)<\/origDate>/);
  const dated = one(xml, /<note>(Dated[^<]*)<\/note>/);
  const dateText = origDate ?? (dated ? dated.replace(/^Dated\s*/, "").replace(/\s*\(f\. [^)]*\)\.?$/, "").replace(/\.$/, "") : null);
  const year = dateText ? [...dateText.matchAll(/\((\d{4})\)/g)].map((m) => Number(m[1])).pop() ?? [...dateText.matchAll(/\b(1\d{3})\b/g)].map((m) => Number(m[1])).pop() : undefined;
  const century = /Manuscripts, Sanskrit--(\d+)(?:st|nd|rd|th) century/.exec(xml)?.[1] ?? /Manuscripts--India--(\d+)(?:st|nd|rd|th) century/.exec(xml)?.[1];
  const c = century ? Number(century) : null;
  const dateFrom = year ?? (c ? (c - 1) * 100 + 1 : null);
  const dateTo = year ?? (c ? c * 100 : null);
  const base = `${OPENN}/${path}/data/`;
  const leaves: Leaf[] = [];
  for (const m of xml.matchAll(/<surface n="([^"]*)"[^>]*>([\s\S]*?)<\/surface>/g)) {
    const web = /url="(web\/[^"]+)"/.exec(m[2])?.[1];
    const thumb = /url="(thumb\/[^"]+)"/.exec(m[2])?.[1];
    if (web) leaves.push({ label: decode(m[1]), service: null, image: base + web, thumb: thumb ? base + thumb : null });
  }
  return {
    path, shelfmark: shelfmark.replace(/^Ms\. /, "Ms. "), title, vernacular, language: lang, script: vernacular && DEVA.test(vernacular) ? "Devanāgarī" : null,
    material, folios: folios ? Number(folios) : null, dateText, dateFrom, dateTo, summary: one(xml, /<summary>([\s\S]*?)<\/summary>/), leaves,
    source: `${base}${path}_TEI.xml`,
  };
}

/** Penn's Sanskrit records: Ms. Coll. 390 items and Ms. Indic volumes whose description says Sanskrit. */
export const isPennSanskrit = (r: PennRecord) => /sanskrit/i.test(r.language ?? "");
export const pennCandidates = (paths: string[]) => paths.filter((p) => /^0002\/(mscoll390_item\d+|msindic\d+)$/.test(p)).map((p) => p.replace(/^0002\//, ""));

/** Records grouped into works by the spelling-blind form of their title. */
export function groupByWork(records: PennRecord[]): Map<string, PennRecord[]> {
  const m = new Map<string, PennRecord[]>();
  for (const r of records) { const k = fold(r.title); if (!k) continue; (m.get(k) ?? m.set(k, []).get(k)!).push(r); }
  return m;
}

const q = (s: string | number | boolean | null) => (s === null ? "null" : typeof s === "number" || typeof s === "boolean" ? String(s) : `'${s.replace(/'/g, "''")}'`);
export const PENN_RIGHTS = "Images: public domain (Creative Commons Public Domain Mark). Description: © University of Pennsylvania Libraries, CC BY 4.0. Shown from OPenn.";

/** SQL that adds Penn's repository, then each work and its witnesses; safe to run again. */
export function pennSql(records: PennRecord[]): string[] {
  const out = ["insert into ed_repositories (slug, name, place, iiif, tier, url, kind) values ('penn-libraries-openn', 'Penn Libraries (OPenn / Colenda)', 'Philadelphia', false, 'open', 'https://openn.library.upenn.edu/html/0002.html', 'Library (US)') on conflict (slug) do nothing"];
  for (const [folded, rs] of groupByWork(records)) {
    const first = rs[0];
    out.push(`insert into ed_works (title, folded) select ${q(first.title)}, '${JSON.stringify([folded])}'::jsonb where not exists (select 1 from ed_work_titles where folded = ${q(folded)} and work_id in (select id from ed_works where pandit_id is null))`);
    out.push(`insert into ed_work_titles (work_id, title, folded) select w.id, ${q(first.title)}, ${q(folded)} from ed_works w where w.title = ${q(first.title)} and w.pandit_id is null and not exists (select 1 from ed_work_titles t where t.work_id = w.id and t.folded = ${q(folded)}) order by w.id limit 1`);
    for (const r of rs) {
      out.push(
        "insert into ed_witnesses (work_id, repository_id, shelfmark, script, material, date_text, date_from, date_to, folios, leaves, rights, tier, sample) " +
        `select (select t.work_id from ed_work_titles t join ed_works w on w.id = t.work_id and w.pandit_id is null where t.folded = ${q(folded)} order by t.work_id limit 1), (select id from ed_repositories where slug = 'penn-libraries-openn'), ` +
        `${q(r.shelfmark)}, ${q(r.script)}, ${q(r.material)}, ${q(r.dateText)}, ${q(r.dateFrom)}, ${q(r.dateTo)}, ${q(r.folios)}, ${r.leaves.length ? q(JSON.stringify(r.leaves)) + "::jsonb" : "null"}, ${q(PENN_RIGHTS)}, 'open', false ` +
        "on conflict (repository_id, shelfmark) do update set script = excluded.script, material = excluded.material, date_text = excluded.date_text, date_from = excluded.date_from, date_to = excluded.date_to, folios = excluded.folios, leaves = excluded.leaves",
      );
      out.push(`insert into ed_witness_sources (witness_id, catalogue, page, url) select x.id, 'Penn Libraries, OPenn TEI description', ${q(r.path)}, ${q(r.source)} from ed_witnesses x where x.shelfmark = ${q(r.shelfmark)} and x.repository_id = (select id from ed_repositories where slug = 'penn-libraries-openn') and not exists (select 1 from ed_witness_sources s where s.witness_id = x.id)`);
    }
  }
  return out;
}
