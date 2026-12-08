import type { VnApparatus } from "../../import/vatulanatha";

const KIND: Record<VnApparatus["kind"], string> = {
  variant: "Variant reading",
  emendation: "Emendation",
  division: "Word division",
  construal: "Construal",
  crux: "Crux (corrupt text)",
  "kfn-adopted": "Reading from the KSTS footnote, adopted",
  correction: "Correction of the e-text",
};
const RENDERING: Record<string, string> = { in_text: "In the text", on_record: "On record", declined: "Declined", alternative: "Alternative" };

/** The apparatus of a passage: where the Sanskrit is uncertain, every reading with its sigla and every English rendering on record. */
export function ApparatusEntries({ entries }: { entries: VnApparatus[] }) {
  return (
    <div className="app-entries">
      {entries.map((e) => (
        <article key={e.id} className="app-entry" id={e.id}>
          <p className="app-entry__head">
            <span className="eye">{KIND[e.kind]}</span>{" "}
            <span className={`chip chip--${e.status === "open" ? "open" : "settled"}`}>{e.status === "open" ? "open question" : "settled"}</span>
          </p>
          <p className="app-entry__lemma" lang="sa-Latn"><em>{e.lemma}</em></p>
          {e.readings.length > 0 && (
            <ul className="app-readings">
              {e.readings.map((r, i) => (
                <li key={i}>
                  <em lang="sa-Latn">{r.text}</em> <span className="sigla">{r.sigla.join(", ")}</span>
                  {r.adopted && <> <strong className="app-adopted">adopted</strong></>}
                  {r.note && <span className="meta"> · {r.note}</span>}
                </li>
              ))}
            </ul>
          )}
          {e.renderings.length > 0 && (
            <ul className="app-renderings">
              {e.renderings.map((r, i) => (
                <li key={i} className={`app-rendering app-rendering--${r.status}`}>
                  <span className="eye">{RENDERING[r.status]}</span> “{r.en}”
                  {r.credit && <span className="meta"> — {r.credit}</span>}
                  {r.basis && <span className="meta"> · on {r.basis}</span>}
                  {r.construal && <span className="meta app-construal"> {r.construal}</span>}
                  {r.note && <span className="meta app-construal"> {r.note}</span>}
                </li>
              ))}
            </ul>
          )}
          {e.note && <p className="meta">{e.note}</p>}
        </article>
      ))}
    </div>
  );
}
