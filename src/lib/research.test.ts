import { beforeAll, describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readdirSync, readFileSync } from "node:fs";
import { researchGroups, renderResearchMarkdown, HOW_MADE } from "./research";
import { renderResearchDocx } from "./research-docx";
import type { Entry } from "./bibliography";
import { assemble, crossrefYear, kindOf, normaliseTheme, searchOpenAlex, SQL_CACHED, SQL_USED, visargaPassages, type Work } from "./research";

const w = (o: Partial<Work>): Work => ({ id: "W1", title: "The guru in Kashmir Shaivism", year: 2001, doi: null, type: "article", cited: 5, authors: ["Padoux, André"], container: "Journal", ...o });

describe("checking a draft", () => {
  it("keeps good records and lists what it leaves out, with the reason", () => {
    const a = assemble("guru kashmir", [
      w({ id: "1" }),
      w({ id: "2", title: "Teachers and texts", doi: "10.1/x", year: 2000 }),
      w({ id: "3", title: "Teachers wrongly dated", doi: "10.1/y", year: 1990 }),
      w({ id: "4", title: "Teachers with no record", doi: "10.1/z" }),
      w({ id: "5", title: null }),
      w({ id: "6", title: "No author", authors: [], container: undefined }),
      w({ id: "7", title: "THE GURU IN KASHMIR SHAIVISM" }),
    ], { "10.1/x": 2001, "10.1/y": 2005, "10.1/z": null });
    expect(a.kept.map((c) => [c.src.title, c.match])).toEqual([["The guru in Kashmir Shaivism", "verified"], ["Teachers and texts", "subject"]]);
    expect(a.leftOut.map((l) => l.reason)).toEqual(["year doesn't match the record", "no record found for its DOI", "the catalogue record is incomplete", "the catalogue record is incomplete", "a duplicate of an entry already listed"]);
  });
  it("trusts a DOI Crossref could not be asked about, and caps the list", () => {
    expect(assemble("guru", [w({ doi: "10.1/q" })], { "10.1/q": undefined }).kept).toHaveLength(1);
    const many = Array.from({ length: 5 }, (_, i) => w({ id: String(i), title: `Guru study ${i}` }));
    const a = assemble("guru", many, {}, 3);
    expect([a.kept.length, a.leftOut.length]).toEqual([3, 2]);
  });
  it("tells translations and editions from studies by their titles", () => {
    expect(kindOf("The Spandakarikas, a translation")).toBe("translation");
    expect(kindOf("Utpaladeva: critical edition")).toBe("edition");
    expect(kindOf("The guru in Kashmir")).toBe("study");
  });
  it("finds Visarga passages for a theme", () => {
    const p = visargaPassages("svatantrya", 5);
    expect(p.length).toBeGreaterThan(0);
    expect(p[0].src.url).toContain("/t/");
  });
});

describe("catalogue calls (stubbed)", () => {
  const stub = (body: unknown, status = 200) => (async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;
  it("reads OpenAlex works into records", async () => {
    const r = await searchOpenAlex("guru", { studies: true, languages: ["en"], from: 1990 }, stub({ results: [{ id: "W9", doi: "https://doi.org/10.1/a", title: "T", publication_year: 1999, type: "article", cited_by_count: 3, authorships: [{ author: { display_name: "André Padoux" } }], primary_location: { source: { display_name: "J" }, landing_page_url: "https://x" }, biblio: { volume: "4", first_page: "1", last_page: "9" } }] }));
    expect(r[0]).toMatchObject({ doi: "10.1/a", authors: ["Padoux, André"], container: "J", volume: "4", pages: "1–9", cited: 3 });
  });
  it("reads Crossref's year, and tells unknown from unreachable", async () => {
    expect(await crossrefYear("10.1/a", stub({ message: { issued: { "date-parts": [[1999]] } } }))).toBe(1999);
    expect(await crossrefYear("10.1/a", stub({}, 404))).toBeNull();
    expect(await crossrefYear("10.1/a", stub({}, 500))).toBeUndefined();
  });
  it("normalises a theme", () => expect(normaliseTheme("  The  Guru ")).toBe("the guru"));
});

describe("the stored copy and the monthly count", () => {
  let db: PGlite;
  beforeAll(async () => {
    db = new PGlite();
    for (const f of readdirSync("src/db/migrations").filter((x) => x.endsWith(".sql")).sort())
      for (const stmt of readFileSync(`src/db/migrations/${f}`, "utf8").split("--> statement-breakpoint")) if (stmt.trim()) await db.exec(stmt);
  });
  it("finds a recent copy for the same theme and filters, not an old one", async () => {
    await db.exec(`insert into research_queries (theme, filters, snapshot, made_at) values ('guru', '{"a":1}', '{"kept":[]}', now()), ('old', '{"a":1}', '{"kept":[]}', now() - interval '40 days')`);
    expect((await db.query(SQL_CACHED, ["guru", '{"a":1}', "30"])).rows).toHaveLength(1);
    expect((await db.query(SQL_CACHED, ["guru", '{"a":2}', "30"])).rows).toHaveLength(0);
    expect((await db.query(SQL_CACHED, ["old", '{"a":1}', "30"])).rows).toHaveLength(0);
  });
  it("counts only this month's fresh research bibliographies of the owner", async () => {
    await db.exec(`insert into bibliographies (owner_id, kind, title, options) values ('u1', 'research', 'a', '{"fresh": true}'), ('u1', 'research', 'b', '{"fresh": false}'), ('u1', 'annotated', 'c', '{"fresh": true}'), ('u2', 'research', 'd', '{"fresh": true}')`);
    expect(((await db.query(SQL_USED, ["u1"])).rows[0] as { n: number }).n).toBe(1);
  });
});

describe("the document", () => {
  const e = (id: number, matchedBy: Entry["matchedBy"], title: string, kind: "study" | "edition" | "translation" = "study", included = true): Entry => ({ id, sourceId: id, src: { kind, authors: ["Ratié, Isabelle"], title, year: "2011" }, mine: false, annotation: "", ordinal: id, linked: [], included, why: null, matchedBy });
  const list = [e(1, "verified", "Study A"), e(2, "subject", "Study B"), e(3, "visarga", "Spandakārikā 1.1", "translation"), e(4, "verified", "Edition C", "edition"), e(5, "verified", "Unticked", "study", false)];
  it("puts Visarga passages first, leaves out what is unticked, and marks subject matches", () => {
    expect(researchGroups(list).map((g) => [g.heading, g.entries.map((x) => x.id)])).toEqual([["Primary passages on Visarga", [3]], ["Editions", [4]], ["Studies", [1, 2]]]);
    const md = renderResearchMarkdown("Pratyabhijñā", "chicago", list, 3, new Date("2026-12-09"));
    expect(md).toContain("A RESEARCH BIBLIOGRAPHY");
    expect(md).toContain("No AI wrote any of it");
    expect(md).toContain("3 suggestions that could not be verified were left out");
    expect(md).toMatch(/Study B[^\n]*†/);
    expect(md).not.toContain("Unticked");
    expect(HOW_MADE(1, 1)).toContain("1 suggestion that could not be verified was left out");
  });
  it("makes a Word file", async () => {
    const { default: JSZip } = await import("jszip");
    const xml = await (await JSZip.loadAsync(await renderResearchDocx("Pratyabhijñā", "chicago", list, 3))).file("word/document.xml")!.async("string");
    expect(xml).toContain("Pratyabhijñā");
    expect(xml).toContain("Study B");
  });
});
