"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { StudyPanels, type StudyData } from "./StudyPanels";

/**
 * Reading pages are built once and served to everyone, so they hold only the open previews of the
 * study. A member's browser asks /api/study for the full study of the page's units, once per page;
 * the server decides what to send, so the full study never reaches anyone who may not read it.
 */
type State = { member: boolean; study: Record<string, StudyData> };
const Ctx = createContext<State>({ member: false, study: {} });

export function StudyGate({ slug, keys, children }: { slug: string; keys: string[]; children: ReactNode }) {
  const [state, setState] = useState<State>({ member: false, study: {} });
  useEffect(() => {
    if (!keys.length) return;
    let live = true;
    fetch(`/api/study?text=${encodeURIComponent(slug)}&keys=${encodeURIComponent(keys.join(","))}`, { credentials: "same-origin" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j: State | null) => { if (live && j?.member) setState(j); })
      .catch(() => { /* stay on the previews */ });
    return () => { live = false; };
  }, [slug, keys]);
  return <Ctx.Provider value={state}>{children}</Ctx.Provider>;
}

/** One unit's study: the full version for a member, otherwise the preview the page was built with. */
export function UnitStudy({ k, children }: { k: string; children: ReactNode }) {
  const { study } = useContext(Ctx);
  const full = study[k];
  return full ? <StudyPanels s={full} full /> : <>{children}</>;
}

/** The join band, hidden once the reader turns out to be a member. */
export function JoinWhenNotMember({ children }: { children: ReactNode }) {
  const { member } = useContext(Ctx);
  return member ? null : <>{children}</>;
}
