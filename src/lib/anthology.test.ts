import { beforeAll, describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readdirSync, readFileSync } from "node:fs";
import { DEFAULT_OPTIONS, SQL_ADD, SQL_LIST, SQL_MINE, SQL_MOVE, SQL_NOTE, SQL_REMOVE, findPassages, renderMarkdown, staleIn, type Item } from "./anthology";
import { renderDocx } from "./anthology-docx";
import { allPassages, loadPassage } from "./passages";

describe("finding passages", () => {
  it("finds passages by word in any spelling, only as units a document can quote", () => {
    const a = findPassages("svatantrya");
    expect(a.results.length).toBeGreaterThan(0);
    expect(a.results.every((r) => allPassages().some((p) => p.slug === r.slug && p.key === r.key))).toBe(true);
    expect(findPassages("zzzqqq").results).toEqual([]);
  });
});

describe("the document", () => {
  const p = allPassages().find((x) => loadPassage(x.slug, x.key)?.hasTranslation)!;
  const items: Item[] = [{ id: 1, textSlug: p.slug, pageKey: p.key, version: "v0.1", ordinal: 0, heading: null, note: "My note" }];
  const base = { title: "The guru", intro: "A few passages.", query: "guru", options: { ...DEFAULT_OPTIONS, bibtex: true } };
  it("carries title, introduction, the passage with its note and citation, sources and the honesty line", () => {
    const md = renderMarkdown(base, items, undefined, new Date("2026-12-08"));
    expect(md).toContain("# The guru");
    expect(md).toContain("A few passages.");
    expect(md).toContain("> My note");
    expect(md).toContain(loadPassage(p.slug, p.key)!.url);
    expect(md).toContain("Sources, versions and licences");
    expect(md).toContain("none was machine-translated");
    expect(md).toContain("```bibtex");
    expect(md).toContain("compiled on Visarga, 2026-12-08");
  });
  it("says a translation is in preparation, never inventing one", () => {
    const fake = { ...loadPassage(p.slug, p.key)!, translation: [], hasTranslation: false };
    expect(renderMarkdown(base, items, () => fake)).toContain("A Visarga translation is in preparation.");
  });
  it("makes a Word file holding the same passage, note and honesty line", async () => {
    const buf = await renderDocx(base, items, undefined, new Date("2026-12-08"));
    expect(buf.subarray(0, 2).toString()).toBe("PK");
    const { default: JSZip } = await import("jszip");
    const xml = await (await JSZip.loadAsync(buf)).file("word/document.xml")!.async("string");
    expect(xml).toContain("The guru");
    expect(xml).toContain("My note");
    expect(xml).toContain("none was machine-translated");
  });
  it("offers a remake when a cited text has a newer version", () => {
    expect(staleIn([{ ...items[0], version: "v0.0" }])).toEqual([p.slug]);
    expect(staleIn(items.map((i) => ({ ...i, version: loadPassage(p.slug, p.key)!.version })))).toEqual([]);
  });
});

describe("storage", () => {
  let db: PGlite;
  beforeAll(async () => {
    db = new PGlite();
    for (const f of readdirSync("src/db/migrations").filter((x) => x.endsWith(".sql")).sort())
      for (const stmt of readFileSync(`src/db/migrations/${f}`, "utf8").split("--> statement-breakpoint")) if (stmt.trim()) await db.exec(stmt);
    await db.exec("insert into anthologies (owner_id, title) values ('u1', 'Mine'), ('u2', 'Theirs')");
  });
  it("adds each passage once, in order, only to the owner's anthology", async () => {
    await db.query(SQL_ADD, [1, "u1", "yogasutra", "1.2", "v0.1"]);
    await db.query(SQL_ADD, [1, "u1", "yogasutra", "1.3", "v0.1"]);
    await db.query(SQL_ADD, [1, "u1", "yogasutra", "1.2", "v0.1"]);
    await db.query(SQL_ADD, [1, "u2", "yogasutra", "1.4", "v0.1"]);
    const rows = (await db.query(SQL_LIST, [1, "u1"])).rows as { page_key: string }[];
    expect(rows.map((r) => r.page_key)).toEqual(["1.2", "1.3"]);
    expect((await db.query(SQL_LIST, [1, "u2"])).rows).toEqual([]);
  });
  it("moves, annotates and removes, and nobody else can", async () => {
    const [a, b] = ((await db.query(SQL_LIST, [1, "u1"])).rows as { id: number }[]).map((r) => r.id);
    await db.query(SQL_MOVE, [b, 1, "u2", -1]);
    expect(((await db.query(SQL_LIST, [1, "u1"])).rows as { id: number }[]).map((r) => r.id)).toEqual([a, b]);
    await db.query(SQL_MOVE, [b, 1, "u1", -1]);
    expect(((await db.query(SQL_LIST, [1, "u1"])).rows as { id: number }[]).map((r) => r.id)).toEqual([b, a]);
    await db.query(SQL_NOTE, ["a note", "A heading", a, 1, "u2"]);
    await db.query(SQL_NOTE, ["a note", "A heading", a, 1, "u1"]);
    expect(((await db.query(SQL_LIST, [1, "u1"])).rows as { note: string }[]).map((r) => r.note)).toEqual([null, "a note"]);
    await db.query(SQL_REMOVE, [b, 1, "u2"]);
    expect((await db.query(SQL_LIST, [1, "u1"])).rows).toHaveLength(2);
    await db.query(SQL_REMOVE, [b, 1, "u1"]);
    expect((await db.query(SQL_LIST, [1, "u1"])).rows).toHaveLength(1);
    expect(((await db.query(SQL_MINE, ["u1"])).rows as { title: string; n: number }[]).map((r) => [r.title, r.n])).toEqual([["Mine", 1]]);
  });
});
