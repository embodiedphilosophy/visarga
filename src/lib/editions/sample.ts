/**
 * Placeholder catalogue for development and the demo, every row marked `sample`. Real data comes from the
 * repository registry and the catalogues, with a source for each fact. Shelfmarks, dates and folio counts
 * here are invented and must never be shown without the "sample" tag.
 */
import { fold } from "../fold";

const esc = (s: string | number | null) => (s === null ? "null" : typeof s === "number" ? String(s) : `'${s.replace(/'/g, "''")}'`);

export const SAMPLE_WORKS = [
  { pandit: "SAMPLE-0001", title: "Spandakārikā", author: "Vasugupta / Kallaṭa", genre: "Kashmir Śaivism", titles: ["Spandakārikā", "Spandakārikās", "Spanda-kārikā", "Spandakārikāvṛtti", "स्पन्दकारिका"] },
  { pandit: "SAMPLE-0002", title: "Spandanirṇaya", author: "Kṣemarāja", genre: "Kashmir Śaivism", commentaryOn: "Spandakārikā", titles: ["Spandanirṇaya", "स्पन्दनिर्णय"] },
  { pandit: "SAMPLE-0003", title: "Spandasaṃdoha", author: "Kṣemarāja", genre: "Kashmir Śaivism", commentaryOn: "Spandakārikā", titles: ["Spandasaṃdoha", "Spandasandoha"] },
  { pandit: "SAMPLE-0004", title: "Spandapradīpikā", author: "Utpalavaiṣṇava", genre: "Kashmir Śaivism", commentaryOn: "Spandakārikā", titles: ["Spandapradīpikā"] },
] as const;
export const SAMPLE_REPOS = [
  { slug: "sample-library-a", name: "Sample Library A", place: "Sample city", iiif: true, tier: "open" },
  { slug: "sample-library-b", name: "Sample Library B", place: "Sample city", iiif: false, tier: "images_on_request" },
  { slug: "sample-library-c", name: "Sample Library C (closed)", place: "Sample city", iiif: false, tier: "closed" },
] as const;

/** SQL statements that load the placeholder catalogue (for a fresh database). */
export function sampleSql(): string[] {
  const out: string[] = [];
  for (const r of SAMPLE_REPOS) out.push(`insert into ed_repositories (slug, name, place, iiif, tier) values (${esc(r.slug)}, ${esc(r.name)}, ${esc(r.place)}, ${r.iiif}, ${esc(r.tier)})`);
  SAMPLE_WORKS.forEach((w, i) => {
    const folded = JSON.stringify([...new Set(w.titles.map(fold))]);
    out.push(`insert into ed_works (pandit_id, title, commentary_on, author, genre, folded, sample) values (${esc(w.pandit)}, ${esc(w.title)}, ${esc("commentaryOn" in w ? w.commentaryOn : null)}, ${esc(w.author)}, ${esc(w.genre)}, '${folded}', true)`);
    for (const t of w.titles) out.push(`insert into ed_work_titles (work_id, title, folded) values (${i + 1}, ${esc(t)}, ${esc(fold(t))})`);
  });
  out.push("insert into ed_work_relations (work_id, related_id) values (1, 2), (1, 3), (1, 4)");
  const rows: [number, number, string, string, string, string, number, boolean, string, string | null][] = [
    [1, 1, "Sample MS 101", "Śāradā", "birch bark", "sample, 17th c.", 24, true, "open", null],
    [1, 1, "Sample MS 102", "Devanāgarī", "paper", "sample, 19th c.", 31, true, "open", "Sample provenance note: the scan source is disputed."],
    [1, 2, "Sample MS 201", "Śāradā", "paper", "sample, 18th c.", 40, false, "images_on_request", null],
    [1, 3, "Sample MS 301", "Devanāgarī", "paper", "sample, 20th c.", 55, false, "closed", null],
    [2, 1, "Sample MS 103", "Śāradā", "paper", "sample, 18th c.", 62, true, "open", null],
  ];
  rows.forEach(([work, repo, mark, script, material, date, folios, img, tier, prov], i) => {
    const year = Number(/(\d+)(?:th|st|nd|rd) c\./.exec(date)?.[1] ?? 0) * 100;
    out.push(`insert into ed_witnesses (work_id, repository_id, shelfmark, script, material, date_text, date_from, date_to, folios, manifest_url, rights, provenance_note, tier, sample) values (${work}, ${repo}, ${esc(mark)}, ${esc(script)}, ${esc(material)}, ${esc(date)}, ${year - 99}, ${year}, ${folios}, ${img ? esc("https://example.org/sample/manifest.json") : "null"}, ${esc("Sample rights statement.")}, ${esc(prov)}, ${esc(tier)}, true)`);
    out.push(`insert into ed_witness_sources (witness_id, catalogue, page) values (${i + 1}, 'Sample catalogue', 'p. 1')`);
  });
  return out;
}
