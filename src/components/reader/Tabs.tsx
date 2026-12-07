"use client";

import { useEffect, useId, useState, type ReactNode } from "react";

export interface TabSpec { id: string; label: string; count?: number; disabled?: boolean; content: ReactNode }

/** Tabs over content that is already in the page: nothing here is fetched or gated. */
export function Tabs({ tabs, initial, label }: { tabs: TabSpec[]; initial?: string; label: string }) {
  const first = initial && tabs.find((t) => t.id === initial && !t.disabled) ? initial : (tabs.find((t) => !t.disabled)?.id ?? tabs[0].id);
  const [active, setActive] = useState(first);
  const base = useId();
  const enabled = tabs.filter((t) => !t.disabled);
  const move = (dir: number, from: string) => {
    const i = enabled.findIndex((t) => t.id === from);
    const next = enabled[(i + dir + enabled.length) % enabled.length];
    setActive(next.id);
    document.getElementById(`${base}-tab-${next.id}`)?.focus();
  };
  // A link to something inside a tab (a marked reading in the verse, a shared URL) opens the tab that holds it.
  useEffect(() => {
    const reveal = (id: string) => {
      const el = document.getElementById(id);
      const panel = el?.closest('[role="tabpanel"]');
      if (!el || !panel || !panel.id.startsWith(`${base}-panel-`)) return;
      setActive(panel.id.slice(`${base}-panel-`.length));
      requestAnimationFrame(() => { el.scrollIntoView({ block: "center" }); el.classList.add("is-flash"); setTimeout(() => el.classList.remove("is-flash"), 1600); });
    };
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest?.("a[data-lemma]") as HTMLAnchorElement | null;
      if (a) { e.preventDefault(); history.replaceState(null, "", `#${a.dataset.lemma}`); reveal(a.dataset.lemma!); }
    };
    const onHash = () => reveal(decodeURIComponent(location.hash.slice(1)));
    if (location.hash) onHash();
    document.addEventListener("click", onClick);
    window.addEventListener("hashchange", onHash);
    return () => { document.removeEventListener("click", onClick); window.removeEventListener("hashchange", onHash); };
  }, [base]);
  return (
    <div className="tabs">
      <div role="tablist" aria-label={label} className="tabs__list">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            id={`${base}-tab-${t.id}`}
            aria-selected={active === t.id}
            aria-controls={`${base}-panel-${t.id}`}
            aria-disabled={t.disabled || undefined}
            disabled={t.disabled}
            tabIndex={active === t.id ? 0 : -1}
            className={`tabs__tab ${active === t.id ? "is-active" : ""}`}
            onClick={() => setActive(t.id)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") { e.preventDefault(); move(1, t.id); }
              if (e.key === "ArrowLeft") { e.preventDefault(); move(-1, t.id); }
            }}
          >
            {t.label}{t.count !== undefined ? ` · ${t.count}` : ""}
          </button>
        ))}
      </div>
      {tabs.map((t) => (
        <div key={t.id} role="tabpanel" id={`${base}-panel-${t.id}`} aria-labelledby={`${base}-tab-${t.id}`} hidden={active !== t.id} className="tabs__panel">
          {t.content}
        </div>
      ))}
    </div>
  );
}
