import Link from "next/link";
import { JumpBox } from "./JumpBox";
import { partsOf } from "../../lib/parts";
import type { Meta, TocItem } from "./types";

const pageHref = (m: Meta, key: string) => `${m.base ?? `/t/${m.slug}`}/${key}`;

/**
 * The contents of a text, page by page: front matter, the parts, back matter. The part being read
 * opens to show its verses, which link to their place on the page.
 */
export function ReaderContents({ m, current }: { m: Meta; current: string }) {
  const items = new Map<string, TocItem>();
  for (const g of m.toc.groups) for (const i of g.items) items.set(i.key, i);
  const matter = (i: TocItem) => (
    <li key={i.key} className={current === i.key ? "is-current" : ""}>
      <span className="toc__n">—</span><Link href={pageHref(m, i.key)}>{i.label}</Link>
    </li>
  );
  const parts = partsOf(m);
  return (
    <nav aria-label="Contents" className="toc toc--parts">
      <p className="eye toc__title">Contents</p>
      {parts.reduce((n, p) => n + p.keys.length, 0) >= 40 && <JumpBox parts={parts.map((p) => p.keys)} base={m.base ?? `/t/${m.slug}`} slug={m.slug} />}
      {m.toc.front.length > 0 && <ol className="toc__plain">{m.toc.front.map(matter)}</ol>}
      <ol className="toc__pages">
        {parts.map((p) => {
          const here = p.key === current;
          return (
            <li key={p.key} className={`toc__page ${here ? "is-current" : ""}`}>
              <Link href={pageHref(m, p.key)} aria-current={here ? "page" : undefined}>
                <span className="toc__gl">{p.label}</span>
                {p.label !== p.range && <span className="toc__range">{p.range}</span>}
              </Link>
              {here && p.keys.length > 1 && (
                <ol className="toc__units">
                  {p.keys.map((k) => (
                    <li key={k}>
                      <span className="toc__n">{items.get(k)?.n ?? k}</span>
                      <a href={`#${k}`}>{items.get(k)?.label ?? k}</a>
                    </li>
                  ))}
                </ol>
              )}
            </li>
          );
        })}
      </ol>
      {m.toc.back.length > 0 && (
        <>
          <p className="eye toc__after">After the text</p>
          <ol className="toc__plain">{m.toc.back.map(matter)}</ol>
        </>
      )}
    </nav>
  );
}
