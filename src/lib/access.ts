/**
 * Gating in one place. The text is always open; members pay for the study layer. Every members-only
 * item has an open preview, and the server decides which version to send: the full content is never
 * put in the page for someone who may not read it.
 */
export type Feature =
  | "study:word-by-word"
  | "study:rendering-reasons"
  | "study:editorial-reading"
  | "study:lexicon"
  | "study:compare"
  | "study:search"
  | "study:notes"
  | "study:export"
  | "study:tools"
  | "notebook";

export interface Viewer {
  id: string;
  email: string;
  isMember: boolean;
  /** Editors are the emails granted by hand in MEMBER_EMAILS. They see the Desk. */
  isEditor: boolean;
  /** Admins see everything in the Desk, including members and money (see lib/roles.ts). */
  isAdmin: boolean;
}

/** The signed-in person, or null for anyone anonymous (and for everyone until sign-in is configured). */
export async function currentViewer(): Promise<Viewer | null> {
  const { getAuth } = await import("./auth");
  const { grantedEmails, isMemberEmail, membershipFor } = await import("./membership");
  const auth = getAuth();
  if (!auth) return null;
  try {
    const { data } = await auth.getSession();
    const user = data?.user;
    if (!user?.email) return null;
    const row = await membershipFor(user.email);
    const granted = grantedEmails();
    const { adminEmails, deskRole } = await import("./roles");
    const role = deskRole(user.email, granted, adminEmails());
    return { id: user.id, email: user.email, isMember: isMemberEmail(user.email, granted, row) || role !== null, isEditor: role !== null, isAdmin: role === "admin" };
  } catch {
    return null;
  }
}

export function canAccess(viewer: Viewer | null, feature: Feature): boolean {
  void feature;
  return !!viewer?.isMember;
}

/** A short open excerpt: whole sentences up to about `max` characters, ending in "[…]". */
export function preview(text: string, max = 260): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastStop = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf(": "), cut.lastIndexOf("; "));
  const body = lastStop > max * 0.5 ? cut.slice(0, lastStop + 1) : cut.slice(0, cut.lastIndexOf(" "));
  return `${body.trim()} […]`;
}
