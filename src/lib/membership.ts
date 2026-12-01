/** Membership rules, free of any SDK so they are easy to test. */
/** Emails given the study layer by hand (editors, the general editor), comma-separated in MEMBER_EMAILS. */
export const grantedEmails = (): string[] =>
  (process.env.MEMBER_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);

/** Pure: is this email a member, given the allowlist and a membership row (if any)? */
export function isMemberEmail(email: string, granted: string[], row?: { endsAt: Date | null } | null, now = new Date()): boolean {
  const e = email.trim().toLowerCase();
  if (granted.includes(e)) return true;
  if (!row) return false;
  return row.endsAt === null || row.endsAt > now;
}

export async function membershipFor(email: string): Promise<{ plan: string; endsAt: Date | null; isFounding: boolean } | null> {
  if (!process.env.DATABASE_URL) return null;
  try {
    const postgres = (await import("postgres")).default;
    const sql = postgres(process.env.DATABASE_URL, { max: 1, prepare: false });
    try {
      const rows = await sql`select plan, ends_at, is_founding from memberships where email = ${email.trim().toLowerCase()} limit 1`;
      const r = rows[0] as { plan: string; ends_at: Date | null; is_founding: boolean } | undefined;
      return r ? { plan: r.plan, endsAt: r.ends_at, isFounding: r.is_founding } : null;
    } finally {
      await sql.end({ timeout: 2 });
    }
  } catch {
    return null;
  }
}
