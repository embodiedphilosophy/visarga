"use server";

import { redirect } from "next/navigation";
import { currentViewer } from "../../lib/access";
import { LIVE_SLUGS } from "../../lib/keys";
import { allTexts } from "../../lib/corpus";
import { checkManuscript } from "../../import/manuscript-check";
import { describeParse, parseStandard } from "../../import/standard";
import { createDraft, deleteDraft, getDraft, publishDraft, unpublish, type DraftReport } from "../../lib/drafts";

const UNITS = ["Sūtra", "Kārikā", "Gāthā", "Section", "Paragraph", "Verse"];
const MAX_BYTES = 3 * 1024 * 1024;

async function editor() {
  const v = await currentViewer();
  if (!v?.isEditor) redirect("/account");
  return v;
}

export async function uploadDraft(form: FormData): Promise<void> {
  const v = await editor();
  const slug = String(form.get("slug") ?? "");
  const unit = String(form.get("unit") ?? "");
  const pasted = String(form.get("pasted") ?? "");
  const file = form.get("file");
  const back = (msg: string): never => redirect(`/desk/add?error=${encodeURIComponent(msg)}`);
  if (!process.env.DATABASE_URL) back("The database is not connected yet.");
  if (!allTexts().some((t) => t.slug === slug) || (LIVE_SLUGS as string[]).includes(slug)) back("Choose a text from the list that is not already live.");
  if (!UNITS.includes(unit)) back("Choose what a unit is called in this text.");
  let markdown = pasted;
  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_BYTES) back("That file is larger than 3 MB.");
    if (!/\.(md|markdown|txt)$/i.test(file.name)) back("Upload a Markdown (.md) file. Word and PDF files are not accepted yet.");
    markdown = await file.text();
  }
  markdown = markdown.replace(/^﻿/, "");
  if (!markdown.trim()) back("Upload a file or paste the manuscript.");
  if (new TextEncoder().encode(markdown).length > MAX_BYTES) back("That manuscript is larger than 3 MB.");

  const issues = checkManuscript(markdown, unit);
  let summary = "";
  let parsed = false;
  let title = "";
  try {
    const std = parseStandard(markdown, unit);
    parsed = true;
    summary = describeParse(std);
    title = std.title;
  } catch (e) {
    issues.push({ line: 1, message: e instanceof Error ? e.message : "The manuscript could not be read." });
  }
  const report: DraftReport = { issues, summary, parsed, bytes: new TextEncoder().encode(markdown).length };
  const id = await createDraft({ slug, title: title || slug, unit, markdown, report, by: v.email });
  redirect(`/desk/drafts/${id}`);
}

export async function publishAction(form: FormData): Promise<void> {
  const v = await editor();
  const id = Number(form.get("id"));
  const version = String(form.get("version") ?? "").trim().slice(0, 20) || "v0.1";
  const d = await getDraft(id);
  if (!d) redirect("/desk/add?error=That+draft+no+longer+exists.");
  const issues = checkManuscript(d.markdown, d.unit);
  if (issues.length) redirect(`/desk/drafts/${id}?error=${encodeURIComponent("Fix the problems in the report before publishing.")}`);
  const std = parseStandard(d.markdown, d.unit);
  await publishDraft({ slug: d.text_slug, title: std.title, unit: d.unit, version, std, draftId: id, by: v.email });
  redirect(`/desk/add?published=${encodeURIComponent(d.text_slug)}`);
}

export async function unpublishAction(form: FormData): Promise<void> {
  await editor();
  const slug = String(form.get("slug") ?? "");
  if ((LIVE_SLUGS as string[]).includes(slug)) redirect("/desk/add");
  await unpublish(slug);
  redirect("/desk/add");
}

export async function deleteDraftAction(form: FormData): Promise<void> {
  await editor();
  await deleteDraft(Number(form.get("id")));
  redirect("/desk/add");
}

async function admin() {
  const v = await currentViewer();
  if (!v?.isAdmin) redirect("/desk");
  return v;
}

const GRANT_KINDS = ["teacher", "gift", "comp", "editor"];

/** Give a membership by hand: a teacher's free year, a gift, a comp. Admin only. Stripe memberships are not touched here. */
export async function grantMembershipAction(form: FormData): Promise<void> {
  await admin();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const kind = String(form.get("kind") ?? "");
  const end = String(form.get("ends") ?? "");
  const back = (msg: string): never => redirect(`/desk/members?error=${encodeURIComponent(msg)}`);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) back("Enter a valid email address.");
  if (!GRANT_KINDS.includes(kind)) back("Choose the kind of membership.");
  const endsAt = new Date(`${end}T23:59:59Z`);
  if (!end || Number.isNaN(endsAt.getTime()) || endsAt.getTime() < Date.now()) back("Choose an end date in the future.");
  if (!process.env.DATABASE_URL) back("The database is not connected yet.");
  const { saveMembership, customerIdFor } = await import("../../lib/billing-db");
  if (await customerIdFor(email)) back("That person pays through Stripe. Change it there, not here.");
  await saveMembership(email, { plan: kind, isFounding: false, customerId: null as unknown as string, endsAt });
  redirect("/desk/members?granted=1");
}
