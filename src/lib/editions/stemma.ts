/** The stemma: groups of witnesses the person judges to share an ancestor. The tool draws their tree and lists the variants each group shares; it never proposes or decides a relationship. */
import type { Collation } from "./collate";
import { readingsAt } from "./collate";
import { needsChoice } from "./readings";
import { withSql } from "./finder";

export type GroupState = "accepted" | "proposed" | "unsettled";
export interface Group { id: number; name: string; parentId: number | null; members: number[]; state: GroupState }
export interface Wit { id: number; siglum: string }

const GREEK = "αβγδεζηθικλμνξοπρστυφχψ";
export function nextGroupName(used: string[]): string {
  for (let r = 1; r < 20; r++) for (const g of GREEK) { const n = r === 1 ? g : g + r; if (!used.includes(n)) return n; }
  return "g" + used.length;
}

/** Ids of every witness in a group, including those in groups beneath it. */
export function leavesOf(g: Group, all: Group[], seen = new Set<number>()): number[] {
  if (seen.has(g.id)) return [];
  seen.add(g.id);
  return [...g.members, ...all.filter((x) => x.parentId === g.id).flatMap((x) => leavesOf(x, all, seen))];
}

/** Would making `parent` the parent of `id` create a loop? */
export function wouldLoop(id: number, parent: number | null, all: Group[]): boolean {
  for (let p = parent, n = 0; p !== null && n < 100; n++) { if (p === id) return true; p = all.find((g) => g.id === p)?.parentId ?? null; }
  return false;
}

export interface Shared { label: string; reading: string; sigla: string[] }
/** The readings that two or more of the group's witnesses share and no witness outside the group has. Whether such a reading is a significant error is for the person to judge. */
export function sharedVariants(c: Collation, group: string[], everyone: string[]): Shared[] {
  const inside = new Set(group), out: Shared[] = [];
  if (group.length < 2) return out;
  for (const col of c.columns) {
    if (!needsChoice(col)) continue;
    for (const r of readingsAt(col, true)) {
      const mine = r.sigla.filter((s) => inside.has(s));
      if (mine.length >= 2 && r.sigla.every((s) => inside.has(s)) && everyone.some((s) => !inside.has(s) && col.cells[s])) out.push({ label: col.label === "+" ? "added" : col.label, reading: r.text === "—" ? "om." : r.text, sigla: mine });
    }
  }
  return out;
}

export interface Node { key: string; label: string; x: number; y: number; kind: "root" | "group" | "witness"; state?: GroupState }
export interface Edge { from: string; to: string; state?: GroupState }
/** A top-down tree layout: ω at the top, groups beneath, witnesses at the leaves. Witnesses in no group hang from ω. */
export function layout(groups: Group[], wits: Wit[]): { nodes: Node[]; edges: Edge[]; width: number; height: number } {
  const byId = new Map(wits.map((w) => [w.id, w]));
  const placed = new Set<number>();
  const nodes: Node[] = [], edges: Edge[] = [];
  const W = 70, H = 90;
  let nextX = 0, maxDepth = 0;
  const visited = new Set<number>();
  function place(g: Group, depth: number, parent: string): number {
    visited.add(g.id);
    maxDepth = Math.max(maxDepth, depth);
    const key = `g${g.id}`, xs: number[] = [];
    for (const k of groups.filter((x) => x.parentId === g.id && !visited.has(x.id))) xs.push(place(k, depth + 1, key));
    for (const m of g.members) {
      const w = byId.get(m);
      if (!w || placed.has(m)) continue;
      placed.add(m); maxDepth = Math.max(maxDepth, depth + 1);
      nodes.push({ key: `w${m}`, label: w.siglum, x: nextX, y: depth + 1, kind: "witness" });
      edges.push({ from: key, to: `w${m}`, state: g.state }); xs.push(nextX); nextX += W;
    }
    const x = xs.length ? (Math.min(...xs) + Math.max(...xs)) / 2 : (nextX += W) - W;
    nodes.push({ key, label: g.name, x, y: depth, kind: "group", state: g.state });
    edges.push({ from: parent, to: key, state: g.state });
    return x;
  }
  const top: number[] = [];
  for (const g of groups.filter((x) => x.parentId === null || !groups.some((y) => y.id === x.parentId))) if (!visited.has(g.id)) top.push(place(g, 1, "root"));
  for (const w of wits) if (!placed.has(w.id)) { placed.add(w.id); maxDepth = Math.max(maxDepth, 1); nodes.push({ key: `w${w.id}`, label: w.siglum, x: nextX, y: 1, kind: "witness" }); edges.push({ from: "root", to: `w${w.id}` }); top.push(nextX); nextX += W; }
  nodes.push({ key: "root", label: "ω", x: top.length ? (Math.min(...top) + Math.max(...top)) / 2 : 0, y: 0, kind: "root" });
  return { nodes: nodes.map((n) => ({ ...n, x: n.x + 40, y: n.y * H + 30 })), edges, width: Math.max(nextX, W) + 40, height: (maxDepth + 1) * H + 30 };
}

export const SQL_GROUPS = "select g.id, g.name, g.parent_id, g.members, g.state from ed_stemma_groups g join ed_projects p on p.id = g.project_id where g.project_id = $1 and p.owner_id = $2 order by g.id";
export async function loadGroups(projectId: number, owner: string): Promise<Group[]> {
  if (!process.env.DATABASE_URL) return [];
  const rows = (await withSql((sql) => sql.unsafe(SQL_GROUPS, [projectId, owner] as never))) as unknown as { id: number; name: string; parent_id: number | null; members: number[]; state: GroupState }[];
  return rows.map((r) => ({ id: r.id, name: r.name, parentId: r.parent_id, members: r.members, state: r.state }));
}
const OWN = "exists (select 1 from ed_projects p where p.id = $1 and p.owner_id = $2)";
export async function addGroup(projectId: number, owner: string, g: Omit<Group, "id">): Promise<void> {
  await withSql((sql) => sql.unsafe(
    `insert into ed_stemma_groups (project_id, name, parent_id, members, state) select $1, $3, $4, $5::jsonb, $6 where ${OWN}`,
    [projectId, owner, g.name.slice(0, 20), g.parentId, JSON.stringify(g.members), g.state] as never));
}
export async function updateGroup(projectId: number, owner: string, id: number, g: Omit<Group, "id" | "name"> & { name: string }): Promise<void> {
  await withSql((sql) => sql.unsafe(
    `update ed_stemma_groups set name = $4, parent_id = $5, members = $6::jsonb, state = $7 where id = $3 and project_id = $1 and ${OWN}`,
    [projectId, owner, id, g.name.slice(0, 20), g.parentId, JSON.stringify(g.members), g.state] as never));
}
export async function deleteGroup(projectId: number, owner: string, id: number): Promise<void> {
  await withSql(async (sql) => {
    await sql.unsafe(`update ed_stemma_groups set parent_id = null where parent_id = $3 and project_id = $1 and ${OWN}`, [projectId, owner, id] as never);
    await sql.unsafe(`delete from ed_stemma_groups where id = $3 and project_id = $1 and ${OWN}`, [projectId, owner, id] as never);
  });
}
