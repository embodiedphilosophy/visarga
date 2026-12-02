"use server";

import { redirect } from "next/navigation";
import { getAuth } from "../../lib/auth";
import { absolute } from "../../lib/site";
import { safeNext } from "../../lib/nextpath";

export interface AuthState { ok: boolean; message: string }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Checked = { error: string; email?: undefined; password?: undefined } | { error?: undefined; email: string; password: string };
function check(form: FormData): Checked {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!EMAIL.test(email) || email.length > 254) return { error: "Please enter a valid email address." };
  if (password.length < 8 || password.length > 128) return { error: "Use a password of 8 to 128 characters." };
  return { email, password };
}

export async function signInAction(_prev: AuthState, form: FormData): Promise<AuthState> {
  const auth = getAuth();
  if (!auth) return { ok: false, message: "Sign-in is not open yet." };
  const v = check(form);
  if (v.error !== undefined) return { ok: false, message: v.error };
  const { error } = await auth.signIn.email({ email: v.email, password: v.password });
  if (error) {
    console.error("sign-in failed", { status: error.status, code: (error as { code?: string }).code, message: error.message });
    return { ok: false, message: "That email and password do not match, or the account is not confirmed yet." };
  }
  redirect(safeNext(form.get("next")));
}

export async function signUpAction(_prev: AuthState, form: FormData): Promise<AuthState> {
  const auth = getAuth();
  if (!auth) return { ok: false, message: "Accounts are not open yet." };
  const v = check(form);
  if (v.error !== undefined) return { ok: false, message: v.error };
  const name = String(form.get("name") ?? "").trim().slice(0, 100) || v.email.split("@")[0];
  const { error } = await auth.signUp.email({ email: v.email, password: v.password, name });
  if (error) {
    // Say what the sign-in service said, so a setting problem is not mistaken for a duplicate account.
    console.error("sign-up failed", { status: error.status, code: (error as { code?: string }).code, message: error.message });
    const code = String((error as { code?: string }).code ?? "");
    if (/USER_ALREADY_EXISTS|ALREADY/i.test(code) || /already exist/i.test(error.message ?? "")) {
      return { ok: false, message: "An account with that email already exists. Try signing in." };
    }
    if (/PASSWORD/i.test(code) || /password/i.test(error.message ?? "")) {
      return { ok: false, message: `That password was not accepted: ${error.message}` };
    }
    return { ok: false, message: `We could not create the account (${error.status ?? "error"}${code ? `, ${code}` : ""}): ${error.message ?? "unknown reason"}` };
  }
  redirect(safeNext(form.get("next")));
}

export async function signOutAction(): Promise<void> {
  await getAuth()?.signOut();
  redirect("/");
}

/** Ask for a password reset link. The answer is the same whether or not the address has an account. */
export async function requestResetAction(_prev: AuthState, form: FormData): Promise<AuthState> {
  const auth = getAuth();
  if (!auth) return { ok: false, message: "Accounts are not open yet." };
  const email = String(form.get("email") ?? "").trim();
  if (!EMAIL.test(email) || email.length > 254) return { ok: false, message: "Please enter a valid email address." };
  try {
    const { error } = await auth.requestPasswordReset({ email, redirectTo: absolute("/account/reset") });
    if (error) console.error("password reset request failed", { status: error.status, message: error.message });
  } catch (e) {
    console.error("password reset request threw", e);
  }
  return { ok: true, message: "If there is an account for that address, we have sent a link to choose a new password. Check your email, including spam." };
}

/** Set a new password from the link in the email. */
export async function resetPasswordAction(_prev: AuthState, form: FormData): Promise<AuthState> {
  const auth = getAuth();
  if (!auth) return { ok: false, message: "Accounts are not open yet." };
  const token = String(form.get("token") ?? "");
  const password = String(form.get("password") ?? "");
  if (!token) return { ok: false, message: "This link is not complete. Ask for a new one." };
  if (password.length < 8 || password.length > 128) return { ok: false, message: "Use a password of 8 to 128 characters." };
  const { error } = await auth.resetPassword({ newPassword: password, token });
  if (error) {
    console.error("password reset failed", { status: error.status, message: error.message });
    return { ok: false, message: "That link has expired or was already used. Ask for a new one." };
  }
  redirect("/account");
}
