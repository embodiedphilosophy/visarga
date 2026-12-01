"use client";

import { useActionState } from "react";
import { joinList, type FormState } from "../app/actions";

/** An email-only sign-up. `open` is decided on the server: false when no database is connected yet. */
export function WaitlistForm({
  list, button, open, tone = "light", note,
}: { list: string; button: string; open: boolean; tone?: "light" | "dark"; note?: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(joinList, { ok: false, message: "" });
  if (!open) {
    return <p className={`wl-closed wl-${tone}`}>{note ?? "Sign-ups open soon."}</p>;
  }
  const id = `email-${list}`;
  return (
    <form action={action} className={`wl wl-${tone}`}>
      <input type="hidden" name="list" value={list} />
      <label htmlFor={id} className="wl__label">Email</label>
      <input id={id} name="email" type="email" required autoComplete="email" placeholder="you@example.org" className="wl__input" />
      <button type="submit" className="btn btn-dark wl__btn" disabled={pending}>{pending ? "Sending…" : button}</button>
      <p role="status" className={`wl__msg ${state.ok ? "wl__msg--ok" : ""}`}>{state.message}</p>
    </form>
  );
}
