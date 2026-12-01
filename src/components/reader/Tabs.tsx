"use client";

import { useId, useState, type ReactNode } from "react";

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
