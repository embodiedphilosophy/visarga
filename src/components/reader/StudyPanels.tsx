import type { Para } from "../../import/manuscript";
import { MembersPanel } from "../MembersPanel";
import { Rich } from "../RichText";

/**
 * The study of one unit, as plain data so it can cross from server to browser. The page is built
 * with the open previews; a member's browser then asks /api/study for the full version (StudyGate).
 */
export interface StudyData {
  wordByWord?: { rows: { word: string; form: string; root: string; sense: string }[]; compound?: string } | null;
  reading?: Para[] | null;
  unfolding?: Para[] | null;
  contemplation?: Para[] | null;
}

const paras = (ps: Para[]) => ps.map((p, i) => <p key={i}><Rich p={p} /></p>);

export function StudyPanels({ s, full }: { s: StudyData; full: boolean }) {
  return (
    <>
      {s.wordByWord && (
        <MembersPanel title="Word by word" preview={!full}>
          <div className="wbw-wrap"><table className="wbw">
            <thead><tr><th>Word</th><th>Form</th><th>Stem / root</th><th>Sense</th></tr></thead>
            <tbody>
              {s.wordByWord.rows.map((r) => (
                <tr key={r.word}><td lang="sa-Latn"><em>{r.word}</em></td><td>{r.form}</td><td lang="sa-Latn"><em>{r.root}</em></td><td>{r.sense}</td></tr>
              ))}
            </tbody>
          </table></div>
          {s.wordByWord.compound && <p className="meta">{s.wordByWord.compound}</p>}
        </MembersPanel>
      )}
      {s.reading?.length ? <MembersPanel title="Editorial reading" preview={!full}>{paras(s.reading)}</MembersPanel> : null}
      {s.unfolding?.length ? <MembersPanel title="Unfolding" preview={!full}>{paras(s.unfolding)}</MembersPanel> : null}
      {s.contemplation?.length ? <MembersPanel title="For contemplation" preview={!full}>{paras(s.contemplation)}</MembersPanel> : null}
    </>
  );
}
