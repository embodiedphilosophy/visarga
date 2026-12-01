"use client";

import { useActionState, useState } from "react";
import { signInAction, signUpAction, type AuthState } from "../app/account/actions";

const initial: AuthState = { ok: false, message: "" };

export function AuthForms() {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [inState, inAct, inPending] = useActionState(signInAction, initial);
  const [upState, upAct, upPending] = useActionState(signUpAction, initial);
  const up = mode === "up";
  const state = up ? upState : inState;
  return (
    <form action={up ? upAct : inAct} className="authform">
      <h2 className="h2">{up ? "Create a free account" : "Sign in"}</h2>
      {up && (
        <label>Name<input name="name" type="text" autoComplete="name" /></label>
      )}
      <label>Email<input name="email" type="email" required autoComplete="email" /></label>
      <label>Password<input name="password" type="password" required minLength={8} autoComplete={up ? "new-password" : "current-password"} /></label>
      <button className="btn btn-indigo" disabled={inPending || upPending}>{up ? "Create account" : "Sign in"}</button>
      {state.message && <p role="status" className="meta">{state.message}</p>}
      <p className="meta">
        {up ? "Already have an account? " : "New here? "}
        <button type="button" className="linklike" onClick={() => setMode(up ? "in" : "up")}>{up ? "Sign in" : "Create a free account"}</button>
      </p>
    </form>
  );
}
