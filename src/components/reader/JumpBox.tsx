"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { resolveKey } from "./lemmas";

/** For a long text: type a verse number and go to it. */
export function JumpBox({ parts, base, slug }: { parts: string[][]; base: string; slug: string }) {
  const router = useRouter();
  const [msg, setMsg] = useState("");
  const keys = parts.flat();
  return (
    <form
      className="jump"
      role="search"
      aria-label="Go to a verse"
      onSubmit={(e) => {
        e.preventDefault();
        const v = (new FormData(e.currentTarget).get("to") as string) ?? "";
        const k = resolveKey(v, keys);
        if (k) { setMsg(""); router.push(`${base}/${parts.find((p) => p.includes(k))![0]}#${k}`); }
        else setMsg(v.trim() ? `No page “${v.trim()}”. Try a full number such as ${keys[Math.floor(keys.length / 2)]}.` : "");
      }}
    >
      <label className="eye" htmlFor={`jump-${slug}`}>Go to verse</label>
      <span className="jump__row">
        <input id={`jump-${slug}`} name="to" type="text" inputMode="text" autoComplete="off" placeholder={keys[0]} />
        <button type="submit">Go</button>
      </span>
      {msg && <span className="meta" role="status">{msg}</span>}
      <a className="jump__search" href={`/search?text=${encodeURIComponent(slug)}&q=`}>Search within this text</a>
    </form>
  );
}
