"use client";
import { useEffect, useRef, useState } from "react";
import { leavesOf, thumbOf, type Leaf } from "../../lib/editions/iiif";

/** Shows a witness from the holding library's own IIIF manifest. Nothing is copied or re-hosted; the browser fetches from the library. */
export function IiifViewer({ manifest, leaves: given }: { manifest?: string; leaves?: Leaf[] }) {
  const el = useRef<HTMLDivElement>(null);
  const osd = useRef<import("openseadragon").Viewer | null>(null);
  const [leaves, setLeaves] = useState<Leaf[] | null>(given ?? null);
  const [at, setAt] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (given || !manifest) return;
    let live = true;
    fetch(manifest).then((r) => (r.ok ? r.json() : Promise.reject())).then((j) => { if (!live) return; const l = leavesOf(j); if (l.length) setLeaves(l); else setFailed(true); }).catch(() => live && setFailed(true));
    return () => { live = false; };
  }, [manifest, given]);

  useEffect(() => {
    if (!leaves || !el.current) return;
    let gone = false;
    import("openseadragon").then((m) => {
      if (gone || !el.current) return;
      const OSD = m.default;
      osd.current = OSD({ element: el.current, prefixUrl: "https://cdn.jsdelivr.net/npm/openseadragon@6.1.1/build/openseadragon/images/", showNavigator: false, gestureSettingsMouse: { clickToZoom: false }, crossOriginPolicy: "Anonymous", drawer: "canvas" });
    });
    return () => { gone = true; osd.current?.destroy(); osd.current = null; };
  }, [leaves]);

  useEffect(() => {
    const l = leaves?.[at];
    if (!l || !osd.current) return;
    // IIIF image services send CORS headers; many libraries' plain JPEGs (e.g. OpenN) do not,
    // so those are loaded without a CORS request or the browser refuses them.
    osd.current.open((l.service ? `${l.service}/info.json` : { type: "image", url: l.image!, crossOriginPolicy: false, ajaxWithCredentials: false }) as never);
  }, [leaves, at]);

  if (failed) return <p>The library&rsquo;s viewer could not be loaded here. <a href={manifest ?? "#"} style={{ color: "var(--gold)" }}>Open the manifest</a>.</p>;
  if (!leaves) return <p>Loading images from the library…</p>;
  const go = (n: number) => setAt(Math.min(leaves.length - 1, Math.max(0, n)));
  return (
    <div className="ed-iiif" onKeyDown={(e) => { if (e.key === "ArrowRight") go(at + 1); if (e.key === "ArrowLeft") go(at - 1); }}>
      <div ref={el} className="ed-iiif__stage" role="img" aria-label={`Leaf ${leaves[at].label}`} />
      <div className="ed-iiif__bar">
        <button type="button" onClick={() => go(at - 1)} disabled={at === 0} aria-label="Previous leaf">‹</button>
        <span>fol. {leaves[at].label} · {at + 1} of {leaves.length}</span>
        <button type="button" onClick={() => go(at + 1)} disabled={at === leaves.length - 1} aria-label="Next leaf">›</button>
        <button type="button" onClick={() => osd.current?.setFullScreen(true)}>Full screen</button>
      </div>
      <ol className="ed-iiif__strip">
        {leaves.slice(0, 200).map((l, i) => {
          const t = thumbOf(l);
          return <li key={i}><button type="button" onClick={() => setAt(i)} aria-current={i === at} aria-label={`Leaf ${l.label}`}>{t ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={t} alt="" loading="lazy" /> : l.label}</button></li>;
        })}
      </ol>
    </div>
  );
}
