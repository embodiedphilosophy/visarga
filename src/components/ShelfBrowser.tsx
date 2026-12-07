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

  const [open, setOpen] = useState(false);
  const option = (active: boolean, label: string, n: number | null, onClick: () => void, key: string) => (
    <li key={key}>
      <button type="button" className={`shelf-opt ${active ? "is-active" : ""}`} aria-pressed={active} onClick={onClick} disabled={n === 0}>
        <span>{label}</span>{n !== null && <span className="shelf-opt__n">{n}</span>}
      </button>
    </li>
  );

  return (
    <div className="shelf-browser">
      <aside className="shelf-side" aria-label="Filter the shelf">
        <button type="button" className="shelf-side__toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? "Hide filters" : "Filters"}{filtered ? " · on" : ""}
        </button>
        <div className={`shelf-side__body ${open ? "is-open" : ""}`} role="search">
          <div className="shelf-side__group">
            <label className="shelf-side__label" htmlFor="shelf-q">Find</label>
            <input id="shelf-q" className="shelf-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Title or author" />
          </div>

          <div className="shelf-side__group">
            <p className="shelf-side__label">Order</p>
            <ul className="shelf-opts">
              {option(sort === "order", orderLabel, null, () => setSort("order"), "order")}
              {option(sort === "title", "Title A–Z", null, () => setSort("title"), "title")}
              {option(sort === "author", "Author A–Z", null, () => setSort("author"), "author")}
            </ul>
          </div>

          <div className="shelf-side__group">
            <p className="shelf-side__label">Category</p>
            <ul className="shelf-opts">
              {option(!cat, "All categories", rows.length, () => pickCat(""), "all")}
              {categories.map((c) => option(cat === c.slug, c.short, countCat(c.slug), () => pickCat(c.slug), c.slug))}
            </ul>
          </div>

          <div className="shelf-side__group">
            <p className="shelf-side__label">School</p>
            <ul className="shelf-opts">
              {option(!school, "All schools", null, () => setSchool(""), "all")}
              {(category ? [category] : categories).map((c) => {
                const list = c.schools.filter((s) => countSchool(s.key) > 0);
                if (!list.length) return null;
                return (
                  <li key={c.slug} className="shelf-opts__group">
                    {!category && <p className="shelf-opts__head">{c.short}</p>}
                    <ul className="shelf-opts">
                      {list.map((s) => option(school === s.key, s.title, countSchool(s.key), () => setSchool(s.key), s.key))}
                    </ul>
                  </li>
                );
              })}
            </ul>
          </div>

          {filtered && <button type="button" className="shelf-clear" onClick={reset}>Clear filters</button>}
        </div>
      </aside>

      <div className="shelf-results">
        <p className="meta shelf-results__count" aria-live="polite">
          {shown.length === rows.length ? `${rows.length} texts` : `${shown.length} of ${rows.length} texts`}
          {category && <> · {category.short}</>}
          {school && <> · {categories.flatMap((c) => c.schools).find((s) => s.key === school)?.title}</>}
          {q.trim() && <> · “{q.trim()}”</>}
        </p>

        {letters.length > 0 && (
          <nav className="shelf-letters" aria-label="Jump to letter">
            {letters.map((l) => present.has(l)
              ? <a key={l} href={`#letter-${l}`}>{l}</a>
              : <span key={l} aria-hidden="true">{l}</span>)}
          </nav>
        )}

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
    </div>
  );
}
