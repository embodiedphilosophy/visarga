"use server";
import { redirect } from "next/navigation";
import { currentViewer } from "../../../lib/access";
import { SCHOOL_SLUG, canOpen, moduleByNumber } from "../../../lib/editions/school";
import { setDone } from "../../../lib/editions/school-progress";

/** A learner marks a module of the editing course finished (or not). */
export async function markLesson(form: FormData) {
  const v = await currentViewer();
  const n = Number(form.get("module"));
  const m = Number.isInteger(n) ? moduleByNumber(n) : null;
  if (!v || !m || !process.env.DATABASE_URL || !canOpen(m, v.isMember)) throw new Error("Not allowed.");
  await setDone(v.id, SCHOOL_SLUG, n, form.get("done") === "1");
  redirect(`/editions/school/${SCHOOL_SLUG}/module-${n}`);
}
