"use server";
import { redirect } from "next/navigation";
import { canAccess, currentViewer } from "../../../lib/access";
import { addItem, createAnthology, DEFAULT_OPTIONS, moveItem, removeItem, setMeta, setNote, type AnthologyOptions } from "../../../lib/anthology";

async function member() {
  const v = await currentViewer();
  if (!v || !canAccess(v, "study:tools") || !process.env.DATABASE_URL) throw new Error("Members only.");
  return v;
}
const num = (f: FormData, k: string) => { const n = Number(f.get(k)); if (!Number.isInteger(n) || n <= 0) throw new Error("Bad request."); return n; };
const text = (f: FormData, k: string) => String(f.get(k) ?? "");

/** Adds a passage to the anthology being made, starting one named for the search if there is none yet. */
export async function addPassage(form: FormData) {
  const v = await member();
  const q = text(form, "q");
  let id = Number(form.get("a")) || 0;
  if (!id) id = await createAnthology(v.id, q, q);
  await addItem(id, v.id, text(form, "slug"), text(form, "key"));
  redirect(`/study/anthology?q=${encodeURIComponent(q)}&a=${id}`);
}

export async function saveArrangement(form: FormData) {
  const v = await member();
  const id = num(form, "id");
  const on = (k: string) => form.get(k) === "on";
  const options: AnthologyOptions = { ...DEFAULT_OPTIONS, devanagari: on("devanagari"), iast: on("iast"), translation: on("translation"), notes: on("notes"), citeVersions: on("citeVersions"), bibtex: on("bibtex") };
  await setMeta(id, v.id, text(form, "title"), text(form, "intro"), options);
  redirect(`/study/anthology/${id}`);
}

export async function itemAction(form: FormData) {
  const v = await member();
  const id = num(form, "id"), item = num(form, "item");
  const op = text(form, "op");
  if (op === "remove") await removeItem(id, item, v.id);
  else if (op === "up" || op === "down") await moveItem(id, item, v.id, op === "up" ? -1 : 1);
  else if (op === "note") await setNote(id, item, v.id, text(form, "note"), text(form, "heading"));
  redirect(`/study/anthology/${id}`);
}
