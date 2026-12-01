"use server";

import { LISTS, addToList, isConfigured, type ListName } from "../lib/waitlist";

export interface FormState {
  ok: boolean;
  message: string;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function joinList(_prev: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim();
  const list = String(form.get("list") ?? "") as ListName;
  if (!EMAIL.test(email) || email.length > 254) return { ok: false, message: "Please enter a valid email address." };
  if (!LISTS.includes(list)) return { ok: false, message: "That list does not exist." };
  if (!isConfigured()) return { ok: false, message: "Sign-ups are not open yet. Please try again soon." };
  try {
    await addToList(email, list);
    return { ok: true, message: "Thank you. You are on the list." };
  } catch {
    return { ok: false, message: "Something went wrong. Please try again." };
  }
}
