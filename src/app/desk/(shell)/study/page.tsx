import type { Metadata } from "next";
import { STUDY_LAYERS } from "../../../../lib/desk";
export const metadata: Metadata = { title: "Study layer" };
type Cell = "full" | "part" | "none";
const ROWS: { name: string; cells: [Cell, Cell, Cell, Cell, Cell]; note: string }[] = [
  { name: "Pratyabhijñāhṛdaya", cells: ["part", "part", "part", "none", "none"], note: "Unfolding 20 sūtras · contemplation 7 · word by word 1" },
  { name: "Vātūlanātha’s Sūtras", cells: ["none", "none", "none", "full", "none"], note: "Editorial readings on every sūtra" },
];
export default function Study() {
  return (
    <>
      <p className="deskeye">Texts</p>
      <h1>Study layer</h1>
      <p className="desklead">What exists beneath the free text, for members. Coverage is written here by hand from what is built.</p>
      <div className="deskcover" role="table" aria-label="Study layer coverage">
        <div className="h" /> {STUDY_LAYERS.map((l) => <div className="h" key={l}>{l}</div>)}
        {ROWS.flatMap((r) => [<div className="n" key={r.name}>{r.name}</div>, ...r.cells.map((c, i) => <div key={r.name + i} className={c}>{c === "full" ? "Complete" : c === "part" ? "Some" : "–"}</div>)])}
      </div>
      {ROWS.map((r) => <p key={r.name} className="deskmeta"><b>{r.name}.</b> {r.note}</p>)}
    </>
  );
}
