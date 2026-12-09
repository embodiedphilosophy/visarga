"use server";
import { redirect } from "next/navigation";
import { canOpenModule } from "../../../../lib/editions/rsas-access";
import { currentViewer } from "../../../../lib/access";
import { SLUG, moduleByNumber } from "../../../../lib/editions/rsas";
import { setDone } from "../../../../lib/editions/school-progress";

/** A learner marks a module finished (or not). Only modules they may open can be marked. */
export async function markModule(form: FormData) {
  const v = await currentViewer();
  const n = Number(form.get("module"));
  const m = Number.isInteger(n) ? moduleByNumber(n) : null;
  if (!v || !m || !process.env.DATABASE_URL || !canOpenModule(m.free, v.isMember)) throw new Error("Not allowed.");
  await setDone(v.id, SLUG, n, form.get("done") === "1");
  redirect(`/editions/school/${SLUG}/module-${n}`);
}
