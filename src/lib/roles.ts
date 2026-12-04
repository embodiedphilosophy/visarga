/**
 * Who may use the Desk. Two roles, shown by absence (an editor's Desk simply has no Members or Admin items):
 * Editor, the emails in MEMBER_EMAILS; and Admin, the emails in ADMIN_EMAILS. While ADMIN_EMAILS is not set,
 * every editor is an admin, so nobody is locked out before the list is filled in.
 */
export type DeskRole = "admin" | "editor";

const list = (v: string | undefined) => (v ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
export const adminEmails = (): string[] => list(process.env.ADMIN_EMAILS);

/** Pure: the Desk role for an email, given the editor list and the admin list. */
export function deskRole(email: string, editors: string[], admins: string[]): DeskRole | null {
  const e = email.trim().toLowerCase();
  if (!editors.includes(e) && !admins.includes(e)) return null;
  if (admins.length === 0 || admins.includes(e)) return "admin";
  return "editor";
}
