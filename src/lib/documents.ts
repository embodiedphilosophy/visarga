/**
 * "Your documents": what a member has made with the study tools, for the list at /study/documents and the Study home.
 * Stored by Neon Auth user id. Nothing is read for anyone who is not signed in, and without a database the lists are empty.
 */
import { staleTexts } from "./passages";

export type Tool = "anthology" | "annotated" | "research";

export const TOOLS: Record<Tool, { name: string; plural: string; path: string; blurb: string; empty: string; start: string }> = {
  anthology: {
    name: "Make an anthology", plural: "Anthologies", path: "/study/anthology",
    blurb: "Search every text for a theme and make one document with the Sanskrit, translation and citation of each passage.",
    empty: "You haven't made an anthology yet.", start: "Start an anthology",
  },
  annotated: {
    name: "Annotated bibliography", plural: "Annotated bibliographies", path: "/study/bibliographies",
    blurb: "Collect sources, write a note on each, and export the list.",
    empty: "You haven't made an annotated bibliography yet.", start: "Start an annotated bibliography",
  },
  research: {
    name: "Research bibliography", plural: "Research bibliographies", path: "/study/research",
    blurb: "Name a theme or a text and get a checked draft bibliography to review.",
    empty: "You haven't made a research bibliography yet.", start: "Start a research bibliography",
  },
};
export const TOOL_ORDER: Tool[] = ["anthology", "annotated", "research"];
export const toolOf = (v: unknown): Tool => (TOOL_ORDER as unknown[]).includes(v) ? (v as Tool) : "anthology";

export type Status = "up-to-date" | "needs-remaking" | "draft" | "refreshed" | "older" | "notes-missing";
export const STATUS_LABEL: Record<Status, string> = {
  "up-to-date": "Up to date", "needs-remaking": "Needs remaking", draft: "Draft", refreshed: "Refreshed", older: "Older than a month", "notes-missing": "Sources without a note",
};

export interface DocRow {
  id: number;
  tool: Tool;
  title: string;
  intro: string;
  /** "12 passages · 4 texts", "9 sources". */
  counts: string;
  updatedAt: Date;
  format: string | null;
  status: Status;
  /** Slugs of cited texts that have a newer version than the one the document was made from. */
  stale: string[];
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** An anthology's status from the latest document made from it: none = a draft; a cited text has moved on = needs remaking. */
export function anthologyStatus(made: { versionsCited: Record<string, string> } | null): { status: Status; stale: string[] } {
  if (!made) return { status: "draft", stale: [] };
  const stale = staleTexts(made.versionsCited);
  return { status: stale.length ? "needs-remaking" : "up-to-date", stale };
}

/** A research bibliography is refreshed monthly: older than 30 days says so. */
export function researchStatus(updatedAt: Date, now = new Date()): Status {
  return now.getTime() - updatedAt.getTime() > 30 * 86_400_000 ? "older" : "refreshed";
}

/** An annotated bibliography with sources that have no note says how many. */
export const annotatedStatus = (withoutNote: number): Status => (withoutNote > 0 ? "notes-missing" : "up-to-date");

export const SELECT_ANTHOLOGIES =
  "select a.id, a.title, a.intro, a.updated_at, " +
  "(select count(*)::int from anthology_items i where i.anthology_id = a.id) as n, " +
  "(select count(distinct i.text_slug)::int from anthology_items i where i.anthology_id = a.id) as texts, " +
  "d.format, d.versions_cited from anthologies a " +
  "left join lateral (select format, versions_cited from documents d where d.tool = 'anthology' and d.item_id = a.id order by made_at desc limit 1) d on true " +
  "where a.owner_id = $1 and a.deleted_at is null order by a.updated_at desc";

export const SELECT_BIBLIOGRAPHIES =
  "select b.id, b.title, b.intro, b.updated_at, " +
  "(select count(*)::int from bibliography_entries e where e.bibliography_id = b.id and e.included) as n, " +
  "(select count(*)::int from bibliography_entries e where e.bibliography_id = b.id and e.included and e.annotation = '') as without_note, " +
  "d.format from bibliographies b " +
  "left join lateral (select format from documents d where d.tool = b.kind::text::doc_tool and d.item_id = b.id order by made_at desc limit 1) d on true " +
  "where b.owner_id = $1 and b.kind = $2 and b.deleted_at is null order by b.updated_at desc";

async function withSql<T>(fn: (sql: import("postgres").Sql) => Promise<T>): Promise<T> {
  const postgres = (await import("postgres")).default;
  const sql = postgres(process.env.DATABASE_URL!, { max: 1, prepare: false });
  try {
    return await fn(sql);
  } finally {
    await sql.end({ timeout: 2 });
  }
}

type Raw = { id: number; title: string; intro: string; updated_at: Date; n: number; texts?: number; without_note?: number; format: string | null; versions_cited?: Record<string, string> | null };

export async function documentsFor(userId: string, tool: Tool): Promise<DocRow[]> {
  if (!process.env.DATABASE_URL) return [];
  try {
    const rows = (await withSql((sql) => (tool === "anthology" ? sql.unsafe(SELECT_ANTHOLOGIES, [userId]) : sql.unsafe(SELECT_BIBLIOGRAPHIES, [userId, tool])))) as unknown as Raw[];
    return rows.map((r) => {
      const base = { id: r.id, tool, title: r.title, intro: r.intro, updatedAt: r.updated_at, format: r.format };
      if (tool === "anthology") {
        const { status, stale } = anthologyStatus(r.versions_cited ? { versionsCited: r.versions_cited } : null);
        return { ...base, counts: `${plural(r.n, "passage")} · ${plural(r.texts ?? 0, "text")}`, status, stale };
      }
      return { ...base, counts: plural(r.n, "source"), status: tool === "research" ? researchStatus(r.updated_at) : annotatedStatus(r.without_note ?? 0), stale: [] };
    });
  } catch {
    return [];
  }
}
