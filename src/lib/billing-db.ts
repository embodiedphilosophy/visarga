import type { MembershipChange } from "./billing";

async function withSql<T>(fn: (sql: import("postgres").Sql) => Promise<T>): Promise<T> {
  const postgres = (await import("postgres")).default;
  const sql = postgres(process.env.DATABASE_URL!, { max: 1, prepare: false });
  try {
    return await fn(sql);
  } finally {
    await sql.end({ timeout: 2 });
  }
}

/** Give or extend a membership. A person who is already a founding member stays one. */
export async function saveMembership(email: string, m: MembershipChange): Promise<void> {
  await withSql((sql) => sql`
    insert into memberships (email, plan, is_founding, provider_customer_id, starts_at, ends_at)
    values (${email.trim().toLowerCase()}, ${m.plan}, ${m.isFounding}, ${m.customerId}, now(), ${m.endsAt})
    on conflict (email) do update set
      plan = excluded.plan,
      is_founding = memberships.is_founding or excluded.is_founding,
      provider_customer_id = excluded.provider_customer_id,
      ends_at = excluded.ends_at,
      cancel_reason = null`);
}

/** Change the end of access for the person Stripe knows by this customer id. */
export async function updateByCustomer(customerId: string, m: MembershipChange, reason?: string): Promise<void> {
  await withSql((sql) => sql`
    update memberships set plan = ${m.plan}, ends_at = ${m.endsAt}, cancel_reason = ${reason ?? null}
    where provider_customer_id = ${customerId}`);
}

export async function customerIdFor(email: string): Promise<string | null> {
  return withSql(async (sql) => {
    const rows = await sql`select provider_customer_id from memberships where email = ${email.trim().toLowerCase()} limit 1`;
    return (rows[0]?.provider_customer_id as string | null) ?? null;
  });
}

export async function foundingTaken(): Promise<number> {
  return withSql(async (sql) => Number((await sql`select count(*)::int as n from memberships where is_founding`)[0].n));
}
