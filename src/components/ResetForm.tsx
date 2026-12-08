"use client";

import { useActionState } from "react";
import { resetPasswordAction, type AuthState } from "../app/account/actions";

export function ResetForm({ token }: { token: string }) {
  const [state, act, pending] = useActionState<AuthState, FormData>(resetPasswordAction, { ok: false, message: "" });
  return (
    <form action={act} className="authform">
      <h2 className="h2">Choose a new password</h2>
      <input type="hidden" name="token" value={token} />
      <label>New password<input name="password" type="password" required minLength={8} autoComplete="new-password" /></label>
      <button className="btn btn-indigo" disabled={pending}>Save password</button>
      {state.message && <p role="status" className="meta">{state.message}</p>}
    </form>
  );
}
