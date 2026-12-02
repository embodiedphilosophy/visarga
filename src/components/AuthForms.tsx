"use client";

import { useActionState, useState } from "react";
import { requestResetAction, signInAction, signUpAction, type AuthState } from "../app/account/actions";

const initial: AuthState = { ok: false, message: "" };

export function AuthForms({ next }: { next?: string }) {
  const [mode, setMode] = useState<"in" | "up" | "forgot">("in");
  const [fState, fAct, fPending] = useActionState(requestResetAction, initial);
  const [inState, inAct, inPending] = useActionState(signInAction, initial);
  const [upState, upAct, upPending] = useActionState(signUpAction, initial);
  if (mode === "forgot") {
    return (
      <form action={fAct} className="authform">
        <h2 className="h2">Choose a new password</h2>
        <p className="meta">Enter your email and we will send you a link.</p>
        <label>Email<input name="email" type="email" required autoComplete="email" /></label>
        <button className="btn btn-indigo" disabled={fPending}>Send the link</button>
        {fState.message && <p role="status" className="meta">{fState.message}</p>}
        <p className="meta"><button type="button" className="linklike" onClick={() => setMode("in")}>Back to sign in</button></p>
      </form>
    );
  }
  const up = mode === "up";
  const state = up ? upState : inState;
  return (
    <form action={up ? upAct : inAct} className="authform">
      <h2 className="h2">{up ? "Create a free account" : "Sign in"}</h2>
      {next && <input type="hidden" name="next" value={next} />}
      {next && <p className="meta">Sign in or create a free account, then you will go on to payment.</p>}
      {up && (
        <label>Name<input name="name" type="text" autoComplete="name" /></label>
      )}
      <label>Email<input name="email" type="email" required autoComplete="email" /></label>
      <label>Password<input name="password" type="password" required minLength={8} autoComplete={up ? "new-password" : "current-password"} /></label>
      <button className="btn btn-indigo" disabled={inPending || upPending}>{up ? "Create account" : "Sign in"}</button>
      {state.message && <p role="status" className="meta">{state.message}</p>}
      {!up && <p className="meta"><button type="button" className="linklike" onClick={() => setMode("forgot")}>Forgot your password?</button></p>}
      <p className="meta">
        {up ? "Already have an account? " : "New here? "}
        <button type="button" className="linklike" onClick={() => setMode(up ? "in" : "up")}>{up ? "Sign in" : "Create a free account"}</button>
      </p>
    </form>
  );
}
