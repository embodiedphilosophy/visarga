import { isVerse, type Block, type Para } from "../import/manuscript";

export function Rich({ p }: { p: Para }) {
  return (
    <>
      {p.map((r, i) =>
        r.strong ? <strong key={i}>{r.t}</strong> : r.em ? <em key={i}>{r.t}</em> : <span key={i}>{r.t}</span>,
      )}
    </>
  );
}

export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) =>
        isVerse(b) ? (
          <blockquote key={i} className="verse">
            {b.verse.map((line, j) => (
              <span key={j} className="verse__line"><Rich p={line} /></span>
            ))}
          </blockquote>
        ) : (
          <p key={i}><Rich p={b} /></p>
        ),
      )}
    </>
  );
}
