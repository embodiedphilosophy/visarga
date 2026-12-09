import { Fragment } from "react";
import { figureImage, type Figure } from "../../lib/editions/school";

/** Inline marks: **bold**, *italic*, `code`, [text](url). */
function inline(s: string, key = ""): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|\*(.+?)\*|`(.+?)`|\[([^\]]+)\]\((https?:[^)]+)\)/g;
  let last = 0, m: RegExpExecArray | null, i = 0;
  while ((m = re.exec(s))) {
    if (m.index > last) out.push(s.slice(last, m.index));
    const k = `${key}${i++}`;
    if (m[1] !== undefined) out.push(<strong key={k}>{inline(m[1], k)}</strong>);
    else if (m[2] !== undefined) out.push(<em key={k}>{m[2]}</em>);
    else if (m[3] !== undefined) out.push(<code key={k}>{m[3]}</code>);
    else out.push(<a key={k} href={m[5]}>{m[4]}</a>);
    last = re.lastIndex;
  }
  if (last < s.length) out.push(s.slice(last));
  return out;
}
const FIG = /\[Fig\. (\d+\.\d+)\]/g;

function Figure({ f, staging }: { f: Figure; staging: boolean }) {
  const src = figureImage(f.id);
  if (!src && !staging) return null;
  return (
    <figure className="rs-fig">
      {src ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={src} alt={f.title} loading="lazy" /> : <div className="rs-fig__soon" role="note"><b>Fig. {f.id} · {f.type}</b><span>{f.shows}</span><i>Figure not drawn yet</i></div>}
      <figcaption><b>Fig. {f.id}.</b> {f.title}</figcaption>
    </figure>
  );
}

/** The editors' lesson text. Figure markers like [Fig. 4.2] become the figure, placed right after the paragraph that cites it. */
export function LessonBody({ md, figures, staging = false }: { md: string; figures: Figure[]; staging?: boolean }) {
  const byId = new Map(figures.map((f) => [f.id, f]));
  const blocks = md.split(/\n{2,}/);
  const out: React.ReactNode[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i].trim();
    if (!b) continue;
    if (b.startsWith("#### ")) { out.push(<h2 key={i} className="rs-h">{b.slice(5)}</h2>); continue; }
    if (b.startsWith("|")) {
      // a table: header, separator, rows (the converter may put blank lines between rows)
      const rows = [b];
      while (i + 1 < blocks.length && blocks[i + 1].trim().startsWith("|")) rows.push(blocks[++i].trim());
      const cells = rows.join("\n").split("\n").filter((r) => !/^\|[-| ]+\|$/.test(r)).map((r) => r.replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
      out.push(<table key={i} className="rs-table"><thead><tr>{cells[0].map((c, j) => <th key={j}>{inline(c)}</th>)}</tr></thead><tbody>{cells.slice(1).map((r, a) => <tr key={a}>{r.map((c, j) => <td key={j}>{inline(c)}</td>)}</tr>)}</tbody></table>);
      continue;
    }
    if (/^(- |\d+\. )/.test(b)) {
      const items = [b];
      while (i + 1 < blocks.length && /^(- |\d+\. )/.test(blocks[i + 1].trim())) items.push(blocks[++i].trim());
      const ordered = /^\d+\. /.test(b);
      const Tag = ordered ? "ol" : "ul";
      out.push(<Tag key={i} className="rs-list">{items.map((it, a) => <li key={a}>{inline(it.replace(/^(- |\d+\. )/, ""))}</li>)}</Tag>);
      continue;
    }
    const ids = [...b.matchAll(FIG)].map((m) => m[1]);
    const text = b.replace(/\*\*\[Fig\. \d+\.\d+\]\*\*|\[Fig\. \d+\.\d+\]/g, "").replace(/\s+([.,;:])/g, "$1").trim();
    out.push(<Fragment key={i}><p className="rs-text">{inline(text)}</p>{ids.map((id) => byId.get(id) && <Figure key={id} f={byId.get(id)!} staging={staging} />)}</Fragment>);
  }
  return <>{out}</>;
}
