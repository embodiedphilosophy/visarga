/** Word-by-word collation of the transcriptions in a project. Pure: the same texts always give the same table, so nothing is stored and nothing goes out of date. */
import { toIast } from "../fold";

/** Words of a transcription: split on spaces, dandas and bars; verse numbers and bare punctuation are dropped. */
export function tokenize(text: string): string[] {
  return text.normalize("NFC").split(/[\s।॥|]+/).map((w) => w.replace(/^[\[\](){}.,;:'"‘’“”*]+|[\[\](){}.,;:'"‘’“”*]+$/g, "")).filter((w) => w && !/^[\d०-९.]+$/.test(w));
}

/** The comparison key that ignores the spelling differences editors treat as orthographic: anusvāra and class nasals, b/v, doubling after r. */
export function orthKey(word: string): string {
  let k = toIast(word).normalize("NFC").toLowerCase().replace(/[^a-zāīūṛṝḷḹēōṃṁḥṅñṇṭḍśṣ]/g, "");
  k = k.replace(/[ṃṁṅñṇ]/g, "ṃ").replace(/b/g, "v");
  k = k.replace(/r([kgcjṭḍtdpvmyvlśṣs])\1/g, "r$1");
  return k;
}

export type CellKind = "same" | "orth" | "subst" | "omit" | "add";
export interface Cell { text: string; kind: CellKind }
export interface Column { index: number; label: string; base: string | null; cells: Record<string, Cell> }
export interface Collation { base: string; columns: Column[]; sigla: string[]; stats: { words: number; loci: number; substantive: number; orthographic: number } }

const similar = (a: string, b: string) => {
  const m = a.length, n = b.length;
  if (!m || !n) return false;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return 1 - prev[n] / Math.max(m, n) >= 0.5;
};

/** Aligns a witness's words to the base's. For each base word: the witness word facing it, or null; and the words the witness adds before each base position. */
export function align(base: string[], other: string[]): { at: (string | null)[]; add: string[][] } {
  const n = base.length, m = other.length;
  const bk = base.map(orthKey), ok = other.map(orthKey);
  const GAP = -1;
  const score = (i: number, j: number) => (bk[i] === ok[j] ? 3 : similar(bk[i], ok[j]) ? 1 : -1);
  const S: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = 1; i <= n; i++) S[i][0] = i * GAP;
  for (let j = 1; j <= m; j++) S[0][j] = j * GAP;
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) S[i][j] = Math.max(S[i - 1][j - 1] + score(i - 1, j - 1), S[i - 1][j] + GAP, S[i][j - 1] + GAP);
  const at: (string | null)[] = new Array(n).fill(null);
  const add: string[][] = Array.from({ length: n + 1 }, () => []);
  let i = n, j = m;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && S[i][j] === S[i - 1][j - 1] + score(i - 1, j - 1)) { at[i - 1] = other[j - 1]; i--; j--; }
    else if (i > 0 && S[i][j] === S[i - 1][j] + GAP) { i--; }
    else { add[i].unshift(other[j - 1]); j--; }
  }
  return { at, add };
}

const kindOf = (baseWord: string, w: string | null): CellKind => (w === null ? "omit" : w === baseWord ? "same" : orthKey(w) === orthKey(baseWord) ? "orth" : "subst");

/** Collates the witnesses against the base witness. Witnesses with no text are left out. */
export function collate(witnesses: { siglum: string; text: string }[], baseSiglum?: string): Collation | null {
  const have = witnesses.map((w) => ({ siglum: w.siglum, words: tokenize(w.text) })).filter((w) => w.words.length);
  if (have.length < 2) return null;
  const base = have.find((w) => w.siglum === baseSiglum) ?? have[0];
  const others = have.filter((w) => w !== base);
  const aligned = others.map((w) => ({ siglum: w.siglum, ...align(base.words, w.words) }));
  const columns: Column[] = [];
  const addColumn = (slot: number) => {
    const cells: Record<string, Cell> = {};
    for (const a of aligned) if (a.add[slot].length) cells[a.siglum] = { text: a.add[slot].join(" "), kind: "add" };
    if (Object.keys(cells).length) columns.push({ index: columns.length, label: "+", base: null, cells });
  };
  for (let k = 0; k < base.words.length; k++) {
    addColumn(k);
    const cells: Record<string, Cell> = { [base.siglum]: { text: base.words[k], kind: "same" } };
    for (const a of aligned) cells[a.siglum] = { text: a.at[k] ?? "—", kind: kindOf(base.words[k], a.at[k]) };
    columns.push({ index: columns.length, label: String(k + 1), base: base.words[k], cells });
  }
  addColumn(base.words.length);
  const kinds = columns.map((c) => Object.values(c.cells).map((x) => x.kind));
  return {
    base: base.siglum, columns, sigla: [base.siglum, ...others.map((o) => o.siglum)],
    stats: {
      words: base.words.length, loci: columns.length,
      substantive: kinds.filter((k) => k.some((x) => x === "subst" || x === "omit" || x === "add")).length,
      orthographic: kinds.filter((k) => !k.some((x) => x === "subst" || x === "omit" || x === "add") && k.includes("orth")).length,
    },
  };
}

/** The readings at one column grouped, as an apparatus would: each distinct reading with its sigla. */
export function readingsAt(col: Column, hideOrthographic: boolean): { text: string; sigla: string[]; kind: CellKind }[] {
  const groups = new Map<string, { text: string; sigla: string[]; kind: CellKind }>();
  for (const [siglum, c] of Object.entries(col.cells)) {
    const key = hideOrthographic && c.kind === "orth" ? col.base ?? c.text : c.text;
    const g = groups.get(key) ?? { text: key, sigla: [], kind: hideOrthographic && c.kind === "orth" ? "same" : c.kind };
    g.sigla.push(siglum);
    groups.set(key, g);
  }
  return [...groups.values()];
}
