"use server";
import { redirect } from "next/navigation";
import { currentViewer } from "../../../lib/access";
import { saveChoice } from "../../../lib/editions/readings";
import { addWitness, createProject, FREE_PROJECTS, listProjects, removeWitness, saveTranscription, setReviewed, setSiglum } from "../../../lib/editions/workbench";

async function signedIn() {
  const v = await currentViewer();
  if (!v || !process.env.DATABASE_URL) throw new Error("Sign in to use the Workbench.");
  return v;
}
const num = (f: FormData, k: string) => { const n = Number(f.get(k)); if (!Number.isInteger(n) || n <= 0) throw new Error("Bad request."); return n; };
const text = (f: FormData, k: string) => String(f.get(k) ?? "");

/** The free plan keeps three projects; a fourth asks for membership and existing projects stay open. */
async function newProject(v: Awaited<ReturnType<typeof signedIn>>, title: string, workId: number | null) {
  if (!v.isMember && (await listProjects(v.id)).length >= FREE_PROJECTS) redirect("/editions/workbench?limit=1");
  return createProject(v.id, title, workId);
}

export async function startProject(form: FormData) {
  const v = await signedIn();
  const id = await newProject(v, text(form, "title"), null);
  redirect(`/editions/workbench/${id}`);
}

/** From a witness record: add it to an existing project, or to a new one started for its work. */
export async function addToProject(form: FormData) {
  const v = await signedIn();
  const witness = num(form, "witness");
  let project = Number(form.get("project")) || 0;
  if (!project) project = await newProject(v, text(form, "title"), null);
  await addWitness(project, v.id, witness);
  redirect(`/editions/workbench/${project}`);
}

export async function witnessAction(form: FormData) {
  const v = await signedIn();
  const project = num(form, "project"), pw = num(form, "pw");
  const op = text(form, "op");
  if (op === "remove") await removeWitness(pw, v.id);
  else if (op === "siglum" && !(await setSiglum(pw, v.id, text(form, "siglum")))) redirect(`/editions/workbench/${project}?taken=1`);
  redirect(`/editions/workbench/${project}`);
}

export async function saveLines(form: FormData) {
  const v = await signedIn();
  const project = num(form, "project"), pw = num(form, "pw");
  const op = text(form, "op");
  await saveTranscription(pw, v.id, text(form, "text"));
  if (op === "review") await setReviewed(pw, v.id, true);
  redirect(op === "review" ? `/editions/workbench/${project}` : `/editions/workbench/${project}/transcribe/${pw}?saved=1`);
}

export async function chooseReading(form: FormData) {
  const v = await signedIn();
  const project = num(form, "project"), position = Number(form.get("position"));
  if (!Number.isInteger(position) || position < 0) throw new Error("Bad request.");
  const chosen = text(form, "chosen");
  if (chosen) await saveChoice(project, v.id, { base: text(form, "base"), position, baseWord: text(form, "baseWord"), chosen, note: text(form, "note") });
  redirect(`/editions/workbench/${project}/readings?base=${encodeURIComponent(text(form, "base"))}&from=${Number(form.get("from")) || 0}#l${position}`);
}
