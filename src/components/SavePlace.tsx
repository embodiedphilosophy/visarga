"use client";

import { useState } from "react";

/** "Save my place": saves this page as where the reader left off. Signed-out readers are sent to sign in. */
export function SavePlace({ slug, pageKey }: { slug: string; pageKey: string }) {
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  return (
    <button
      type="button"
      className="linklike"
      disabled={state === "saving"}
      onClick={async () => {
        setState("saving");
        try {
          const r = await fetch("/api/place", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ slug, key: pageKey }) });
          if (r.status === 401) { window.location.href = "/account"; return; }
          setState(r.ok ? "saved" : "error");
        } catch {
          setState("error");
        }
      }}
    >
      {state === "saved" ? "Place saved" : state === "error" ? "Could not save" : state === "saving" ? "Saving…" : "Save my place"}
    </button>
  );
}
