/** Merging works that differ only by title decoration ("Atha …", "Śrī …", "… prārambhaḥ"), so one text is one work across libraries. */
import { fold } from "../fold";

/** Words catalogers add around a title that are not part of the work's name, as folded spellings. */
const LEADING = ["atha", "athatha", "om", "srisri", "sri", "shri", "srimad", "srimat", "iti", "namah"];
const TRAILING = ["prarambhah", "prarambha", "prarambhaha", "samaptam", "samapta", "sampurnam", "sampurna", "likhyate", "likhyata", "itisamaptam", "pustakam", "granthah", "stotram"];

/** The key two titles share when they name the same work; keeps the folded title itself when stripping would leave too little. */
export function workKey(title: string): string {
  let k = fold(title);
  for (let changed = true; changed; ) {
    changed = false;
    for (const w of LEADING) if (k.startsWith(w) && k.length - w.length >= 5) { k = k.slice(w.length); changed = true; }
    for (const w of TRAILING) if (k.endsWith(w) && k.length - w.length >= 5) { k = k.slice(0, -w.length); changed = true; }
  }
  return k;
}

export interface WorkRow { id: number; panditId: string | null; titles: string[] }
export interface Merge { keep: number; drop: number[]; key: string }

/** Groups unmatched works by shared key. Works with a Pandit ID are never merged away. */
export function planMerges(works: WorkRow[]): Merge[] {
  const groups = new Map<string, WorkRow[]>();
  for (const w of works) {
    if (w.panditId) continue;
    const keys = new Set(w.titles.map(workKey).filter(Boolean));
    for (const k of keys) groups.set(k, [...(groups.get(k) ?? []), w]);
  }
  // Union works that share any key, so a chain of spellings ends up as one group.
  const parent = new Map<number, number>();
  const find = (x: number): number => { let r = x; while (parent.get(r) !== undefined && parent.get(r) !== r) r = parent.get(r)!; return r; };
  for (const w of works) parent.set(w.id, w.id);
  for (const g of groups.values()) for (const w of g.slice(1)) parent.set(find(w.id), find(g[0].id));
  const byRoot = new Map<number, number[]>();
  for (const w of works) if (!w.panditId) byRoot.set(find(w.id), [...(byRoot.get(find(w.id)) ?? []), w.id]);
  const out: Merge[] = [];
  for (const ids of byRoot.values()) {
    if (ids.length < 2) continue;
    ids.sort((a, b) => a - b);
    const first = works.find((w) => w.id === ids[0])!;
    out.push({ keep: ids[0], drop: ids.slice(1), key: workKey(first.titles[0] ?? "") });
  }
  return out.sort((a, b) => a.keep - b.keep);
}

/** SQL for one merge: witnesses, titles and relations move to the kept work; the others are removed. */
export function mergeSql(m: Merge): string[] {
  const d = m.drop.join(", ");
  return [
    `update ed_witnesses set work_id = ${m.keep} where work_id in (${d})`,
    `insert into ed_work_titles (work_id, title, folded) select ${m.keep}, title, folded from ed_work_titles where work_id in (${d}) and folded not in (select folded from ed_work_titles where work_id = ${m.keep})`,
    `update ed_works set folded = (select coalesce(jsonb_agg(distinct f), '[]'::jsonb) from (select folded as f from ed_work_titles where work_id = ${m.keep}) x) where id = ${m.keep}`,
    `update ed_work_relations set work_id = ${m.keep} where work_id in (${d}) and related_id <> ${m.keep}`,
    `update ed_work_relations set related_id = ${m.keep} where related_id in (${d}) and work_id <> ${m.keep}`,
    `delete from ed_work_relations where work_id = related_id or work_id in (${d}) or related_id in (${d})`,
    `delete from ed_works where id in (${d})`,
  ];
}
