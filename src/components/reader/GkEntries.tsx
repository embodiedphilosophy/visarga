import type { GkEntry } from "../../import/gaudapadiya";

const KIND: Record<string, string> = {
  structure: "Structure of the edition",
  interpretation: "Interpretation",
  parallel: "Parallel",
  terminology: "Terminology",
  variant: "Variant reading",
  emendation: "Emendation",
  conjecture: "Conjecture",
  construal: "Construal",
  division: "Word division",
  note: "Note",
  grammar: "Grammar",
  orthography: "Orthography",
  source: "Source",
};

/** The editors' notes on a passage where the text can be read more than one way: each reading with who holds it, and the one the translation follows. */
export function GkEntries({ entries }: { entries: GkEntry[] }) {
  return (
    <div className="app-entries">
      {entries.map((e) => (
        <article key={e.id} className="app-entry" id={e.id}>
          <p className="app-entry__head">
            <span className="eye">{KIND[e.kind] ?? e.kind}</span>{" "}
            <span className="meta">{e.locus.replace(/^mu\./, "MU ")}{/^KSTS/.test(e.locus) || !e.page ? "" : ` · ed. p. ${e.page}`}</span>
            {e.readings.length > 0 && e.adopted && (
              <> <span className={`chip chip--${e.adopted === "none" ? "open" : "settled"}`}>{e.adopted === "none" ? "left open" : "settled"}</span></>
            )}
          </p>
          {e.lemma && <p className="app-entry__lemma" lang="sa-Latn"><em>{e.lemma}</em></p>}
          {e.readings.length > 0 && (
            <ul className="app-readings">
              {e.readings.map((r, i) => (
                <li key={i}>
                  <span className="sigla">{r.source}</span> {r.text}
                  {e.adopted && e.adopted === r.source && <> <strong className="app-adopted">followed</strong></>}
                </li>
              ))}
            </ul>
          )}
          {e.options && e.options.length > 0 && <ol className="app-readings">{e.options.map((o, i) => <li key={i}>{o}</li>)}</ol>}
          {e.adopted && e.adopted !== "none" && !e.readings.some((r) => r.source === e.adopted) && <p className="meta">Followed: {e.adopted}</p>}
          {e.note && <p className="app-entry__note">{e.note}</p>}
        </article>
      ))}
    </div>
  );
}
