"use server";
import { redirect } from "next/navigation";
import { currentViewer } from "../../../lib/access";
import { addGroup, deleteGroup, loadGroups, nextGroupName, updateGroup, wouldLoop, type GroupState } from "../../../lib/editions/stemma";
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

/** From the results page: save every ticked witness into one project (a new one for the work, unless one is named). */
export async function saveWitnesses(form: FormData) {
  const v = await signedIn();
  const ids = form.getAll("witness").map(Number).filter((n) => Number.isInteger(n) && n > 0);
  if (ids.length === 0) redirect(`/editions/search?q=${encodeURIComponent(text(form, "q"))}&none=1`);
  let project = Number(form.get("project")) || 0;
  if (!project) project = await newProject(v, text(form, "title"), null);
  for (const id of ids) await addWitness(project, v.id, id);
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

export async function stemmaGroup(form: FormData) {
  const v = await signedIn();
  const project = num(form, "project");
  const op = text(form, "op");
  const id = Number(form.get("id")) || 0;
  const groups = await loadGroups(project, v.id);
  if (op === "delete" && id) await deleteGroup(project, v.id, id);
  else {
    const state = (["accepted", "proposed", "unsettled"].includes(text(form, "state")) ? text(form, "state") : "proposed") as GroupState;
    let parentId = Number(form.get("parent")) || null;
    if (parentId && (id ? wouldLoop(id, parentId, groups) : !groups.some((g) => g.id === parentId))) parentId = null;
    const members = form.getAll("member").map(Number).filter((n) => Number.isInteger(n) && n > 0);
    // a witness sits in one group only: take it out of any other group it was in
    for (const g of groups) if (g.id !== id && g.members.some((m) => members.includes(m))) await updateGroup(project, v.id, g.id, { ...g, members: g.members.filter((m) => !members.includes(m)) });
    const name = text(form, "name").trim() || nextGroupName(groups.map((g) => g.name));
    if (id) await updateGroup(project, v.id, id, { name, parentId, members, state });
    else await addGroup(project, v.id, { name, parentId, members, state });
  }
  redirect(`/editions/workbench/${project}/stemma`);
}
