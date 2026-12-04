/** What the Desk screens read: counts and lists, each safe to ask when there is no database. */
import { listDrafts, listPublished, type DraftRow } from "./drafts";
import { LISTS, countOnList, isConfigured, type ListName } from "./waitlist";
import { ADDED, PUBLISHED, allTexts, collectionBySlug, statusOf, type TextRow } from "./corpus";
import { liveItems } from "./shelf";

async function withSql<T>(fn: (sql: import("postgres").Sql) => Promise<T>, fallback: T): Promise<T> {
  if (!process.env.DATABASE_URL) return fallback;
  try {
    const postgres = (await import("postgres")).default;
    const sql = postgres(process.env.DATABASE_URL, { max: 1, prepare: false });
    try {
      return await fn(sql);
    } finally {
      await sql.end({ timeout: 2 });
    }
  } catch {
    return fallback;
  }
}

/** a•••@gmail.com: the first letter and the domain. The members list shows this until the admin chooses to reveal. */
export function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!domain) return "•••";
  return `${local.slice(0, 1)}•••@${domain}`;
}

export const daysSince = (d: Date | string, now = new Date()) => Math.max(0, Math.floor((now.getTime() - new Date(d).getTime()) / 86_400_000));

export interface NeedsYou { tag: "Check failed" | "Draft" | "Waiting"; title: string; context: string; action: string; href: string; age: number }

/** The things waiting for a decision, oldest first. Only what is really recorded: uploads. */
export async function needsYou(drafts?: DraftRow[]): Promise<NeedsYou[]> {
  const ds = drafts ?? (await listDrafts());
  const out: NeedsYou[] = ds.map((d) => {
    const n = d.report.issues.length;
    const age = daysSince(d.created_at);
    return n
      ? { tag: "Check failed" as const, title: `${d.title} · upload of ${new Date(d.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}`, context: `${n} ${n === 1 ? "fix" : "fixes"} needed before preview`, action: "Open the report", href: `/desk/drafts/${d.id}`, age }
      : { tag: "Draft" as const, title: `${d.title} · ${d.text_slug}`, context: "Checked, not published", action: "Open", href: `/desk/drafts/${d.id}`, age };
  });
  return out.sort((a, b) => b.age - a.age);
}

export async function badges(isAdmin: boolean): Promise<{ add: number; review: number; members: number }> {
  const ds = await listDrafts();
  void isAdmin;
  return { add: ds.length, review: 0, members: 0 };
}

export interface ShelfRow { t: TextRow; status: "live" | "translation" | "todo"; label: string; version: string | null; collection: string; licence: "check" | "none" }

/** Nothing is marked "cleared" until the licence has been confirmed by hand; a text with a source edition or e-text needs checking. */
const licenceOf = (t: TextRow): ShelfRow["licence"] => (t.etext || t.sourceEdition ? "check" : "none");

export async function shelfRows(): Promise<ShelfRow[]> {
  const live = new Map((await liveItems()).map((x) => [x.t.slug, x]));
  return allTexts().map((t) => {
    const l = live.get(t.slug);
    const status: ShelfRow["status"] = l ? "live" : t.tier === "in_progress" ? "translation" : "todo";
    const sanskritOnly = l?.kind === "Sanskrit only";
    return {
      t, status, version: l?.version ?? null, collection: collectionBySlug(t.sectionSlug)?.short ?? "",
      label: status === "live" ? (sanskritOnly ? "Live · Sanskrit" : `Live ${l!.version}`) : status === "translation" ? "In translation" : "To do",
      licence: licenceOf(t),
    };
  }).sort((a, b) => ({ live: 0, translation: 1, todo: 2 })[a.status] - ({ live: 0, translation: 1, todo: 2 })[b.status] || a.t.collectionNumber - b.t.collectionNumber || a.t.sort - b.t.sort);
}

export async function libraryCounts() {
  const rows = await shelfRows();
  return {
    total: rows.length,
    live: rows.filter((r) => r.status === "live").length,
    translation: rows.filter((r) => r.status === "translation").length,
    todo: rows.filter((r) => r.status === "todo").length,
    noEditor: rows.filter((r) => !r.t.generalEditor).length,
  };
}

export async function recentlyPublished(n = 3) {
  const items = await liveItems();
  return items.slice(0, n).map((x) => ({ title: x.t.englishTitle ?? x.t.titleIast, version: x.version, date: x.date }));
}

export interface MemberRow { email: string; plan: string; isFounding: boolean; startsAt: Date; endsAt: Date | null; hasStripe: boolean; cancelReason: string | null }
export async function memberRows(): Promise<MemberRow[] | null> {
  if (!process.env.DATABASE_URL) return null;
  return withSql(async (sql) => (await sql`select email, plan, is_founding, starts_at, ends_at, provider_customer_id, cancel_reason from memberships order by starts_at desc limit 500`).map((r) => ({
    email: r.email as string, plan: r.plan as string, isFounding: r.is_founding as boolean, startsAt: r.starts_at as Date, endsAt: r.ends_at as Date | null, hasStripe: !!r.provider_customer_id, cancelReason: r.cancel_reason as string | null,
  })), null as MemberRow[] | null);
}

export interface ListRow { list: string; label: string; size: number | null; week: number | null; gate: string | null; need: number | null }
const LIST_LABELS: Record<string, { label: string; gate?: string; need?: number }> = {
  founding: { label: "Founding places" },
  "weekly-verse": { label: "Weekly verse" },
  "editors-table": { label: "Editors’ table" },
  "reading-rooms": { label: "Reading rooms", gate: "opens at 150", need: 150 },
  "adopt-a-text": { label: "Adopt a text" },
  institutions: { label: "Institutions", gate: "opens at 5 texts live" },
  "print-editions": { label: "Print editions" },
  "teacher-membership": { label: "Teacher membership" },
};
export async function listRows(): Promise<ListRow[]> {
  const week = isConfigured()
    ? await withSql(async (sql) => Object.fromEntries((await sql`select page, count(*)::int as n from waitlist_signups where created_at > now() - interval '7 days' group by page`).map((r) => [r.page as string, r.n as number])), {} as Record<string, number>)
    : null;
  return Promise.all(LISTS.map(async (l) => ({ list: l, label: LIST_LABELS[l]?.label ?? l, size: await countOnList(l as ListName), week: week ? week[l] ?? 0 : null, gate: LIST_LABELS[l]?.gate ?? null, need: LIST_LABELS[l]?.need ?? null })));
}

export const STUDY_LAYERS = ["Unfolding", "Pointing for contemplation", "Word by word", "Editorial readings", "Reasons for renderings"] as const;
export { ADDED, PUBLISHED, statusOf, listPublished };
