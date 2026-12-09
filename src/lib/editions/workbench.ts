/** The Edition Workbench, first slice: projects, witnesses with sigla, and diplomatic transcription typed by the person. Every query is scoped to the project's owner. */
import { withSql } from "./finder";

/** Non-members keep up to this many projects; more asks for membership, and existing ones stay open. */
export const FREE_PROJECTS = 3;

export const STEPS = ["Witnesses", "Transcribe", "Collate", "Stemma", "Readings", "Apparatus"] as const;
/** Steps that exist yet. The others show on the step bar, greyed. */
/** Which of the six steps exist yet (Stemma and Apparatus come later). */
export const BUILT = [true, true, true, false, true, false] as const;

/** The next free siglum: A, B, C … Z, then A2, B2 … */
export function nextSiglum(used: string[]): string {
  const taken = new Set(used.map((s) => s.toLowerCase()));
  for (let round = 1; round < 100; round++)
    for (let i = 0; i < 26; i++) {
      const s = String.fromCharCode(65 + i) + (round > 1 ? String(round) : "");
      if (!taken.has(s.toLowerCase())) return s;
    }
  return "W" + used.length;
}

/** A siglum is a short label: letters or digits, with optional subscript-style digits, up to 8 characters. */
export const cleanSiglum = (s: string) => s.normalize("NFC").replace(/\s+/g, "").slice(0, 8);

export type TranscriptionStatus = "none" | "in progress" | "reviewed";
export const statusOf = (lines: number, reviewed: boolean): TranscriptionStatus => (lines === 0 ? "none" : reviewed ? "reviewed" : "in progress");

/** The textarea as lines: one per line, trailing space removed, empty lines at the end dropped. Inner empty lines are kept so line numbers match the leaf. */
export function parseLines(text: string): string[] {
  const lines = text.replace(/\r\n?/g, "\n").split("\n").map((l) => l.replace(/\s+$/, "").normalize("NFC"));
  while (lines.length && lines[lines.length - 1] === "") lines.pop();
  return lines.slice(0, 2000).map((l) => l.slice(0, 2000));
}

export interface PwRow { id: number; siglum: string; status: TranscriptionStatus; hasText: boolean }
/** "Before you can collate": every witness needs a reviewed transcription, and at least two witnesses. */
export function readiness(rows: PwRow[]): { ready: number; total: number; canCollate: boolean; missing: string[] } {
  const ready = rows.filter((r) => r.status === "reviewed").length;
  const missing = rows.filter((r) => r.status !== "reviewed").map((r) => `${r.siglum}: ${r.status === "none" ? "no transcription yet" : "mark the transcription as reviewed"}`);
  if (rows.length < 2) missing.unshift("Add at least two witnesses.");
  return { ready, total: rows.length, canCollate: rows.length >= 2 && ready === rows.length, missing };
}

export interface ProjectRow { id: number; title: string; workTitle: string | null; witnesses: number; createdAt: string }
export const SQL_PROJECTS =
  "select p.id, p.title, w.title as work_title, p.created_at, (select count(*)::int from ed_project_witnesses q where q.project_id = p.id) as witnesses " +
  "from ed_projects p left join ed_works w on w.id = p.work_id where p.owner_id = $1 order by p.created_at desc, p.id desc";

export async function listProjects(owner: string): Promise<ProjectRow[]> {
  if (!process.env.DATABASE_URL) return [];
  const rows = (await withSql((sql) => sql.unsafe(SQL_PROJECTS, [owner]))) as unknown as { id: number; title: string; work_title: string | null; created_at: Date; witnesses: number }[];
  return rows.map((r) => ({ id: r.id, title: r.title, workTitle: r.work_title, witnesses: r.witnesses, createdAt: new Date(r.created_at).toISOString() }));
}

export async function createProject(owner: string, title: string, workId: number | null): Promise<number> {
  const rows = (await withSql((sql) => sql.unsafe("insert into ed_projects (owner_id, title, work_id) values ($1, $2, $3) returning id", [owner, title.trim().slice(0, 200) || "Untitled edition", workId] as never))) as unknown as { id: number }[];
  return rows[0].id;
}

export interface ProjectWitness {
  id: number; witnessId: number; siglum: string; repository: string; shelfmark: string; script: string | null; material: string | null; images: boolean;
  lines: number; reviewed: boolean; status: TranscriptionStatus;
}
export interface Project { id: number; title: string; work: { id: number; title: string } | null; witnesses: ProjectWitness[] }

export const SQL_PROJECT = "select p.id, p.title, p.work_id, w.title as work_title from ed_projects p left join ed_works w on w.id = p.work_id where p.id = $1 and p.owner_id = $2";
export const SQL_PROJECT_WITNESSES =
  "select pw.id, pw.witness_id, pw.siglum, pw.reviewed, x.shelfmark, x.script, x.material, r.name as repository, " +
  "((x.manifest_url is not null or x.leaves is not null) and x.tier = 'open') as images, " +
  "(select count(*)::int from ed_transcription_lines l where l.project_witness_id = pw.id and l.text <> '') as lines " +
  "from ed_project_witnesses pw join ed_projects p on p.id = pw.project_id join ed_witnesses x on x.id = pw.witness_id join ed_repositories r on r.id = x.repository_id " +
  "where pw.project_id = $1 and p.owner_id = $2 order by pw.position, pw.id";

export async function getProject(id: number, owner: string): Promise<Project | null> {
  if (!process.env.DATABASE_URL) return null;
  return withSql(async (sql) => {
    const p = (await sql.unsafe(SQL_PROJECT, [id, owner] as never))[0] as unknown as { id: number; title: string; work_id: number | null; work_title: string | null } | undefined;
    if (!p) return null;
    const rows = (await sql.unsafe(SQL_PROJECT_WITNESSES, [id, owner] as never)) as unknown as { id: number; witness_id: number; siglum: string; reviewed: boolean; shelfmark: string; script: string | null; material: string | null; repository: string; images: boolean; lines: number }[];
    return {
      id: p.id, title: p.title, work: p.work_id ? { id: p.work_id, title: p.work_title ?? "" } : null,
      witnesses: rows.map((r) => ({ id: r.id, witnessId: r.witness_id, siglum: r.siglum, repository: r.repository, shelfmark: r.shelfmark, script: r.script, material: r.material, images: r.images, lines: r.lines, reviewed: r.reviewed, status: statusOf(r.lines, r.reviewed) })),
    };
  });
}

/** Adds a witness to a project the person owns, with the next free siglum. Adding it twice changes nothing. */
export async function addWitness(projectId: number, owner: string, witnessId: number): Promise<void> {
  await withSql(async (sql) => {
    const own = (await sql.unsafe("select 1 from ed_projects where id = $1 and owner_id = $2", [projectId, owner] as never)).length;
    if (!own) throw new Error("Not your project.");
    const used = ((await sql.unsafe("select siglum from ed_project_witnesses where project_id = $1", [projectId] as never)) as unknown as { siglum: string }[]).map((r) => r.siglum);
    await sql.unsafe(
      "insert into ed_project_witnesses (project_id, witness_id, siglum, position) values ($1, $2, $3, (select coalesce(max(position), 0) + 1 from ed_project_witnesses where project_id = $1)) on conflict (project_id, witness_id) do nothing",
      [projectId, witnessId, nextSiglum(used)] as never);
    await sql.unsafe("update ed_projects set work_id = (select work_id from ed_witnesses where id = $2) where id = $1 and work_id is null", [projectId, witnessId] as never);
  });
}

export async function setSiglum(pwId: number, owner: string, siglum: string): Promise<boolean> {
  const s = cleanSiglum(siglum);
  if (!s) return false;
  const rows = (await withSql((sql) => sql.unsafe(
    "update ed_project_witnesses pw set siglum = $3 from ed_projects p where pw.id = $1 and p.id = pw.project_id and p.owner_id = $2 and not exists (select 1 from ed_project_witnesses o where o.project_id = pw.project_id and o.id <> pw.id and lower(o.siglum) = lower($3)) returning pw.id",
    [pwId, owner, s] as never))) as unknown as unknown[];
  return rows.length > 0;
}

export async function removeWitness(pwId: number, owner: string): Promise<void> {
  await withSql((sql) => sql.unsafe("delete from ed_project_witnesses pw using ed_projects p where pw.id = $1 and p.id = pw.project_id and p.owner_id = $2", [pwId, owner] as never));
}

export interface Transcription { pwId: number; projectId: number; siglum: string; reviewed: boolean; text: string; witness: { id: number; repository: string; shelfmark: string; manifestUrl: string | null; leaves: import("./iiif").Leaf[] | null; images: boolean } }

export async function getTranscription(pwId: number, owner: string): Promise<Transcription | null> {
  if (!process.env.DATABASE_URL) return null;
  return withSql(async (sql) => {
    const r = (await sql.unsafe(
      "select pw.id, pw.project_id, pw.siglum, pw.reviewed, x.id as wid, x.shelfmark, x.manifest_url, x.leaves, ((x.manifest_url is not null or x.leaves is not null) and x.tier = 'open') as images, rp.name as repository " +
      "from ed_project_witnesses pw join ed_projects p on p.id = pw.project_id join ed_witnesses x on x.id = pw.witness_id join ed_repositories rp on rp.id = x.repository_id where pw.id = $1 and p.owner_id = $2", [pwId, owner] as never))[0] as Record<string, unknown> | undefined;
    if (!r) return null;
    const lines = (await sql.unsafe("select text from ed_transcription_lines where project_witness_id = $1 order by n", [pwId] as never)) as unknown as { text: string }[];
    return { pwId, projectId: r.project_id as number, siglum: r.siglum as string, reviewed: r.reviewed as boolean, text: lines.map((l) => l.text).join("\n"),
      witness: { id: r.wid as number, repository: r.repository as string, shelfmark: r.shelfmark as string, manifestUrl: r.manifest_url as string | null, leaves: (r.leaves as import("./iiif").Leaf[] | null) ?? null, images: r.images as boolean } };
  });
}

/** Replaces the transcription with the typed lines. A change after review needs review again. */
export async function saveTranscription(pwId: number, owner: string, text: string): Promise<boolean> {
  const lines = parseLines(text);
  return withSql(async (sql) => {
    const own = (await sql.unsafe("select 1 from ed_project_witnesses pw join ed_projects p on p.id = pw.project_id where pw.id = $1 and p.owner_id = $2", [pwId, owner] as never)).length;
    if (!own) return false;
    const old = ((await sql.unsafe("select text from ed_transcription_lines where project_witness_id = $1 order by n", [pwId] as never)) as unknown as { text: string }[]).map((l) => l.text);
    if (old.join("\n") === lines.join("\n")) return true;
    await sql.unsafe("delete from ed_transcription_lines where project_witness_id = $1", [pwId] as never);
    for (let i = 0; i < lines.length; i++) await sql.unsafe("insert into ed_transcription_lines (project_witness_id, n, text) values ($1, $2, $3)", [pwId, i + 1, lines[i]] as never);
    await sql.unsafe("update ed_project_witnesses set reviewed = false where id = $1", [pwId] as never);
    return true;
  });
}

export async function setReviewed(pwId: number, owner: string, reviewed: boolean): Promise<void> {
  await withSql((sql) => sql.unsafe(
    "update ed_project_witnesses pw set reviewed = $3 from ed_projects p where pw.id = $1 and p.id = pw.project_id and p.owner_id = $2 and exists (select 1 from ed_transcription_lines l where l.project_witness_id = pw.id and l.text <> '')",
    [pwId, owner, reviewed] as never));
}

/** The typed text of every witness in a project, in project order, for collation. */
export const SQL_TEXTS =
  "select pw.siglum, pw.reviewed, coalesce(string_agg(l.text, E'\\n' order by l.n), '') as text " +
  "from ed_project_witnesses pw join ed_projects p on p.id = pw.project_id left join ed_transcription_lines l on l.project_witness_id = pw.id " +
  "where pw.project_id = $1 and p.owner_id = $2 group by pw.id order by pw.position, pw.id";
export async function projectTexts(projectId: number, owner: string): Promise<{ siglum: string; text: string; reviewed: boolean }[]> {
  if (!process.env.DATABASE_URL) return [];
  return (await withSql((sql) => sql.unsafe(SQL_TEXTS, [projectId, owner] as never))) as unknown as { siglum: string; text: string; reviewed: boolean }[];
}
