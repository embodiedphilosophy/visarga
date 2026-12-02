"use client";

import { useEffect, useState } from "react";

/** Filters the rows of a collection by progress. Each row carries data-status="done" or "todo". */
export function StatusFilter({ done, todo }: { done: number; todo: number }) {
  const [show, setShow] = useState<"all" | "done" | "todo">("all");
  useEffect(() => {
    document.querySelectorAll<HTMLElement>("[data-status]").forEach((el) => {
      el.hidden = show !== "all" && el.dataset.status !== show;
    });
    document.querySelectorAll<HTMLElement>(".shelf-section").forEach((s) => {
      s.hidden = show !== "all" && !s.querySelector("[data-status]:not([hidden])");
    });
  }, [show]);
  const b = (id: "all" | "done" | "todo", label: string) => (
    <button key={id} type="button" className={`shelf-tab ${show === id ? "is-active" : ""}`} aria-pressed={show === id} onClick={() => setShow(id)}>{label}</button>
  );
  return <div className="shelf-tabs shelf-tabs--filter" role="group" aria-label="Show">{b("all", `All · ${done + todo}`)}{b("done", `Completed · ${done}`)}{b("todo", `Still to do · ${todo}`)}</div>;
}
