import { beforeAll, describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readdirSync, readFileSync } from "node:fs";
import { arrange, cite, markdownOf, parseBibtex, plain, renderBibMarkdown, toBibtex, toRis, visargaCatalogue, SQL_ADD_ENTRY, SQL_ADD_SOURCE, SQL_BIBS, SQL_ENTRIES, SQL_E_MOVE, SQL_E_NOTE, SQL_E_REMOVE, DEFAULT_BIB_OPTIONS, type Entry, type Src } from "./bibliography";
import { renderBibDocx } from "./bibliography-docx";

const book: Src = { kind: "edition", authors: ["Singh, Jaideva"], title: "Spanda-Kārikās", publisher: "Motilal Banarsidass", place: "Delhi", year: "1980" };
const article: Src = { kind: "study", authors: ["Dyczkowski, Mark S. G.", "Padoux, André"], title: "The vibration of the Absolute", container: "Journal of Indian Philosophy", volume: "12", pages: "1–20", year: "1984", doi: "10.1000/x" };
const entry = (src: Src, o: Partial<Entry> = {}): Entry => ({ id: 1, sourceId: 1, src, mine: false, annotation: "", ordinal: 0, linked: [], included: true, why: null, matchedBy: "manual", ...o });

describe("citations", () => {
  it("styles a book in Chicago, MLA and APA", () => {
    expect(plain(cite(book, "chicago"))).toBe("Singh, Jaideva. Spanda-Kārikās. Delhi: Motilal Banarsidass, 1980.");
    expect(plain(cite(book, "mla"))).toBe("Singh, Jaideva. Spanda-Kārikās. Motilal Banarsidass, 1980.");
    expect(plain(cite(book, "apa"))).toBe("Singh, J. (1980). Spanda-Kārikās. Motilal Banarsidass.");
    expect(markdownOf(cite(book, "chicago"))).toContain("*Spanda-Kārikās.*");
  });
  it("styles an article with two authors and a DOI link", () => {
    expect(plain(cite(article, "chicago"))).toBe("Dyczkowski, Mark S. G., and André Padoux. “The vibration of the Absolute.” Journal of Indian Philosophy 12 (1984): 1–20. https://doi.org/10.1000/x");
    expect(plain(cite(article, "apa"))).toContain("Dyczkowski, M. S. G., & Padoux, A. (1984).");
    expect(plain(cite({ ...article, authors: ["A, B", "C, D", "E, F"] }, "mla"))).toMatch(/^A, B, et al\./);
  });
});

describe("BibTeX in and out", () => {
  it("reads pasted BibTeX, normalising names, and skips what has no title", () => {
    const { sources, skipped } = parseBibtex(`@book{a, author = {Jaideva Singh and Padoux, André}, title = {Spanda-Kārikās}, year = 1980, publisher = "Motilal"\n}\n@misc{b, note = {no title}\n}`);
    expect(skipped).toBe(1);
    expect(sources).toHaveLength(1);
    expect(sources[0]).toMatchObject({ authors: ["Singh, Jaideva", "Padoux, André"], title: "Spanda-Kārikās", year: "1980", publisher: "Motilal" });
  });
  it("writes BibTeX and RIS that read back", () => {
    expect(parseBibtex(toBibtex([book, article])).sources.map((s) => s.title)).toEqual([book.title, article.title]);
    expect(toRis([article])).toContain("TY  - JOUR");
    expect(toRis([article])).toContain("AU  - Padoux, André");
  });
});

describe("the document", () => {
  const entries = [entry(article, { id: 2, annotation: "Clear on vibration." }), entry(book, { id: 1, linked: [{ slug: "spandanirnaya" }] }), entry({ ...book, kind: "study", title: "Zed", authors: ["Zed, A"] }, { id: 3, mine: true })];
  const b = { title: "Spanda reading list", intro: "For my seminar.", style: "chicago" as const, arrangement: "kind" as const, options: DEFAULT_BIB_OPTIONS };
  it("groups by kind, then A–Z, and can leave out sources without a note", () => {
    expect(arrange(b, entries).map((g) => [g.heading, g.entries.map((e) => e.id)])).toEqual([["Editions", [1]], ["Studies", [2, 3]]]);
    expect(arrange({ ...b, options: { ...DEFAULT_BIB_OPTIONS, includeUnannotated: false } }, entries)[0].entries.map((e) => e.id)).toEqual([2]);
    expect(arrange({ ...b, arrangement: "own" }, entries)[0].entries.map((e) => e.id)).toEqual([2, 1, 3]);
  });
  it("makes Markdown with citations, notes, bears-on and the footer", () => {
    const md = renderBibMarkdown(b, entries, new Date("2026-12-09"));
    expect(md).toContain("# Spanda reading list");
    expect(md).toContain("Clear on vibration.");
    expect(md).toContain("*Bears on:*");
    expect(md).toContain("(entered by the reader)");
    expect(md).toContain("compiled on Visarga, 2026-12-09");
  });
  it("makes a Word file", async () => {
    const buf = await renderBibDocx(b, entries);
    const { default: JSZip } = await import("jszip");
    const xml = await (await JSZip.loadAsync(buf)).file("word/document.xml")!.async("string");
    expect(xml).toContain("Spanda reading list");
    expect(xml).toContain("Clear on vibration.");
  });
  it("offers each live text as a translation to cite", () => {
    const c = visargaCatalogue();
    expect(c.length).toBeGreaterThan(10);
    expect(c.every((x) => x.src.kind === "translation" && x.src.url?.includes(`/t/${x.slug}`))).toBe(true);
  });
});

describe("storage", () => {
  let db: PGlite;
  beforeAll(async () => {
    db = new PGlite();
    for (const f of readdirSync("src/db/migrations").filter((x) => x.endsWith(".sql")).sort())
      for (const stmt of readFileSync(`src/db/migrations/${f}`, "utf8").split("--> statement-breakpoint")) if (stmt.trim()) await db.exec(stmt);
    await db.exec("insert into bibliographies (owner_id, kind, title) values ('u1', 'annotated', 'Mine'), ('u2', 'annotated', 'Theirs'), ('u1', 'research', 'Not annotated')");
  });
  it("adds, annotates, moves and removes entries only for the owner", async () => {
    const add = async (owner: string, src: Src) => {
      const sid = ((await db.query(SQL_ADD_SOURCE, [src.kind, JSON.stringify(src), null, null, `member:${owner}`, "[]"])).rows[0] as { id: number }).id;
      return (await db.query(SQL_ADD_ENTRY, [1, owner, sid, "[]", "manual"])).rows as { id: number }[];
    };
    const a = (await add("u1", book))[0].id, b = (await add("u1", article))[0].id;
    expect(await add("u2", book)).toEqual([]);
    expect(((await db.query(SQL_ENTRIES, [1, "u1"])).rows as { id: number }[]).map((r) => r.id)).toEqual([a, b]);
    expect((await db.query(SQL_ENTRIES, [1, "u2"])).rows).toEqual([]);
    await db.query(SQL_E_MOVE, [b, 1, "u2", -1]);
    await db.query(SQL_E_MOVE, [b, 1, "u1", -1]);
    expect(((await db.query(SQL_ENTRIES, [1, "u1"])).rows as { id: number }[]).map((r) => r.id)).toEqual([b, a]);
    await db.query(SQL_E_NOTE, ["x", a, 1, "u2"]);
    await db.query(SQL_E_NOTE, ["a note", a, 1, "u1"]);
    expect(((await db.query(SQL_ENTRIES, [1, "u1"])).rows as { annotation: string }[]).map((r) => r.annotation)).toEqual(["", "a note"]);
    await db.query(SQL_E_REMOVE, [a, 1, "u2"]);
    expect((await db.query(SQL_ENTRIES, [1, "u1"])).rows).toHaveLength(2);
    await db.query(SQL_E_REMOVE, [a, 1, "u1"]);
    expect((await db.query(SQL_ENTRIES, [1, "u1"])).rows).toHaveLength(1);
    expect(((await db.query(SQL_BIBS, ["u1"])).rows as { title: string; n: number }[]).map((r) => [r.title, r.n])).toEqual([["Mine", 1]]);
  });
});
