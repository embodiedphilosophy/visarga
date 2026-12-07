"use client";

import { useEffect, useState, type ReactNode } from "react";

/** The phone's contents: a button in the location bar that opens a bottom sheet. */
export function ContentsSheet({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open]);
  return (
    <>
      <button type="button" className="sheet-btn" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>☰ Contents</button>
      {open && (
        <div className="sheet" role="dialog" aria-modal="true" aria-label="Contents">
          <button type="button" className="sheet__scrim" aria-label="Close contents" onClick={() => setOpen(false)} />
          <div className="sheet__body">
            <div className="sheet__head"><span className="eye">Contents</span><button type="button" className="linklike" onClick={() => setOpen(false)}>Close</button></div>
            <div onClick={(e) => { if ((e.target as HTMLElement).closest("a")) setOpen(false); }}>{children}</div>
          </div>
        </div>
      )}
    </>
  );
}
