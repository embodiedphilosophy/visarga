"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

/** One text on the shelf, in the plain form the browser needs. Built on the server (lib/shelf.ts). */
export interface ShelfRow {
  slug: string;
  titleIast: string;
  englishTitle: string | null;
  author: string;
  dateText: string | null;
  collectionNumber: number;
  collectionSlug: string;
  collectionShort: string;
  sectionKey: string;
  sectionTitle: string;
  /** Where the row sits in the default order: a group label ("In translation", "Next"…) and its position. */
  group: string;
  groupBlurb: string;
  order: number;
  tags: { label: string; tone: string }[];
  note: string | null;
}

export interface ShelfCategory { number: number; slug: string; short: string; schools: { key: string; title: string }[] }

type Sort = "order" | "title" | "author";

/** Letters and marks: "Ṣaḍdarśana" sorts and files under S, "attributed to Vasugupta" under V. */
const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const authorKey = (a: string) => fold(a.replace(/^attributed to\s+/i, "").replace(/^\(?\s*/, ""));
const initial = (k: string) => (/[a-z]/.test(k[0] ?? "") ? k[0].toUpperCase() : "#");

/**
 * The shelf with filters: by category (collection), by school (section) within it, by a word in the
 * title or author, and in the order of work, or A–Z by title or by author. The choice is kept in the
 * address so a filtered view can be linked.
 */
export function ShelfBrowser({ rows, categories, orderLabel }: { rows: ShelfRow[]; categories: ShelfCategory[]; orderLabel: string }) {
  const [cat, setCat] = useState<string>("");
  const [school, setSchool] = useState<string>("");
  const [sort, setSort] = useState<Sort>("order");
  const [q, setQ] = useState("");

  // Read the address once on arrival, then keep it in step.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const c = p.get("category") ?? "";
    if (categories.some((x) => x.slug === c)) setCat(c);
    const s = p.get("school") ?? "";
    if (categories.some((x) => x.schools.some((y) => y.key === s))) setSchool(s);
    const o = p.get("sort");
    if (o === "title" || o === "author") setSort(o);
    setQ(p.get("q") ?? "");
  }, [categories]);
  useEffect(() => {
    const p = new URLSearchParams();
    if (cat) p.set("category", cat);
    if (school) p.set("school", school);
    if (sort !== "order") p.set("sort", sort);
    if (q.trim()) p.set("q", q.trim());
    const s = p.toString();
    window.history.replaceState(null, "", s ? `?${s}` : window.location.pathname);
  }, [cat, school, sort, q]);

  const category = categories.find((c) => c.slug === cat);
  const countCat = (slug: string) => rows.filter((r) => r.collectionSlug === slug).length;
  const countSchool = (key: string) => rows.filter((r) => r.sectionKey === key).length;

  const shown = useMemo(() => {
    const words = fold(q).split(/\s+/).filter(Boolean);
    const hits = rows.filter((r) => {
      if (cat && r.collectionSlug !== cat) return false;
      if (school && r.sectionKey !== school) return false;
      if (!words.length) return true;
      const hay = fold(`${r.titleIast} ${r.englishTitle ?? ""} ${r.author} ${r.sectionTitle}`);
      return words.every((w) => hay.includes(w));
    });
    if (sort === "title") hits.sort((a, b) => fold(a.titleIast).localeCompare(fold(b.titleIast)));
    else if (sort === "author") hits.sort((a, b) => authorKey(a.author).localeCompare(authorKey(b.author)) || fold(a.titleIast).localeCompare(fold(b.titleIast)));
    else hits.sort((a, b) => a.order - b.order);
    return hits;
  }, [rows, cat, school, sort, q]);

  // Groups: in the order of work, by its own labels; A–Z, by first letter.
  const groups = useMemo(() => {
    const out: { label: string; blurb: string; rows: ShelfRow[] }[] = [];
    for (const r of shown) {
      const label = sort === "order" ? r.group : initial(sort === "title" ? fold(r.titleIast) : authorKey(r.author));
      let g = out[out.length - 1];
      if (!g || g.label !== label) out.push((g = { label, blurb: sort === "order" ? r.groupBlurb : "", rows: [] }));
      g.rows.push(r);
    }
    return out;
  }, [shown, sort]);

  const letters = sort === "order" ? [] : "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  const present = new Set(groups.map((g) => g.label));

  const pickCat = (slug: string) => { setCat(slug); setSchool(""); };
  const reset = () => { setCat(""); setSchool(""); setQ(""); };
  const filtered = !!(cat || school || q.trim());

  const chip = (active: boolean, label: string, onClick: () => void, key: string, disabled = false) => (
    <button key={key} type="button" className={`shelf-tab ${active ? "is-active" : ""}`} aria-pressed={active} onClick={onClick} disabled={disabled}>{label}</button>
  );

  return (
    <div className="shelf-browser">
      <div className="shelf-filters" role="search" aria-label="Filter the shelf">
        <div className="shelf-filters__row">
          <span className="shelf-filters__label">Category</span>
          <div className="shelf-tabs shelf-tabs--filter" role="group" aria-label="Category">
            {chip(!cat, `All · ${rows.length}`, () => pickCat(""), "all")}
            {categories.map((c) => {
              const n = countCat(c.slug);
              return chip(cat === c.slug, `${c.short} · ${n}`, () => pickCat(c.slug), c.slug, n === 0);
            })}
          </div>
        </div>

        <div className="shelf-filters__row">
          <span className="shelf-filters__label">School</span>
          {category ? (
            <div className="shelf-tabs shelf-tabs--filter" role="group" aria-label="School">
              {chip(!school, "All schools", () => setSchool(""), "all")}
              {category.schools.map((s) => {
                const n = countSchool(s.key);
                return n ? chip(school === s.key, `${s.title} · ${n}`, () => setSchool(s.key), s.key) : null;
              })}
            </div>
          ) : (
            <select className="shelf-select" value={school} onChange={(e) => setSchool(e.target.value)} aria-label="School">
              <option value="">All schools</option>
              {categories.map((c) => (
                <optgroup key={c.slug} label={c.short}>
                  {c.schools.filter((s) => countSchool(s.key)).map((s) => (
                    <option key={s.key} value={s.key}>{s.title} ({countSchool(s.key)})</option>
                  ))}
                </optgroup>
              ))}
            </select>
          )}
        </div>

        <div className="shelf-filters__row">
          <span className="shelf-filters__label">Order</span>
          <div className="shelf-tabs shelf-tabs--filter" role="group" aria-label="Order">
            {chip(sort === "order", orderLabel, () => setSort("order"), "order")}
            {chip(sort === "title", "Title A–Z", () => setSort("title"), "title")}
            {chip(sort === "author", "Author A–Z", () => setSort("author"), "author")}
          </div>
        </div>

        <div className="shelf-filters__row">
          <label className="shelf-filters__label" htmlFor="shelf-q">Find</label>
          <input id="shelf-q" className="shelf-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="A title or an author, with or without diacritics" />
        </div>

        <p className="meta shelf-filters__count" aria-live="polite">
          {shown.length === rows.length ? `${rows.length} texts` : `${shown.length} of ${rows.length} texts`}
          {filtered && <> · <button type="button" className="shelf-clear" onClick={reset}>Clear filters</button></>}
        </p>

        {letters.length > 0 && (
          <nav className="shelf-letters" aria-label="Jump to letter">
            {letters.map((l) => present.has(l)
              ? <a key={l} href={`#letter-${l}`}>{l}</a>
              : <span key={l} aria-hidden="true">{l}</span>)}
          </nav>
        )}
      </div>

      {groups.length === 0 && <p className="lead">Nothing matches. <button type="button" className="shelf-clear" onClick={reset}>Clear filters</button></p>}

      {groups.map((g) => (
        <section key={g.label} id={sort === "order" ? undefined : `letter-${g.label}`} className="shelf-section" aria-label={g.label}>
          <h2 className="h3 shelf-section__title">{g.label} <span className="meta">{g.rows.length}</span></h2>
          {g.blurb && <p className="meta">{g.blurb}</p>}
          <ul className="text-rows">
            {g.rows.map((t) => {
              const az = sort === "title";
              const main = az ? t.titleIast : (t.englishTitle ?? t.titleIast);
              const sub = az ? t.englishTitle : (t.englishTitle ? t.titleIast : null);
              return (
                <li key={t.slug} className="text-row">
                  <div className="text-row__main">
                    <h3 className="text-row__title">
                      <Link href={`/t/${t.slug}`}>{main}</Link>
                      {sub && <span className="text-row__iast"> {sub}</span>}
                    </h3>
                    <p className="meta">{t.author}{t.dateText ? ` · ${t.dateText}` : ""} · {t.collectionShort} · {t.sectionTitle}</p>
                  </div>
                  <div className="text-row__tags">
                    {t.tags.map((x) => <span key={x.label} className={`tag tag-${x.tone}`}>{x.label}</span>)}
                    {t.note && <span className="meta">{t.note}</span>}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
