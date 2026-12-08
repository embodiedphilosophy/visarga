"use server";
import { redirect } from "next/navigation";
import { currentViewer } from "../../lib/access";
import { withSql } from "../../lib/editions/finder";

/** A reader reports something wrong in a witness record. Anyone may report; a signed-in reader is recorded. */
export async function reportCorrection(form: FormData) {
  const id = Number(form.get("witness"));
  const message = String(form.get("message") ?? "").trim().slice(0, 2000);
  if (!Number.isInteger(id) || !message || !process.env.DATABASE_URL) redirect(`/editions/witness/${id}`);
  const viewer = await currentViewer();
  await withSql((sql) => sql.unsafe("insert into ed_corrections (witness_id, user_id, message) values ($1, $2, $3)", [id, viewer?.id ?? null, message] as never));
  redirect(`/editions/witness/${id}?reported=1`);
}
