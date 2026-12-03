/**
 * Membership payments through Stripe. Everything that decides who is a member stays in membership.ts and
 * access.ts; this file only turns Stripe's words into a membership row and back. The pure parts are tested.
 */
import { SITE } from "./site";

/** The plans that can be bought online. Teachers' and gift memberships stay on the waiting list for now. */
export const PLANS = {
  "member-year": { label: "Member, a year", env: "STRIPE_PRICE_MEMBER_YEAR", plan: "member", founding: false },
  "member-month": { label: "Member, a month", env: "STRIPE_PRICE_MEMBER_MONTH", plan: "member", founding: false },
  reduced: { label: "Reduced rate, a month", env: "STRIPE_PRICE_REDUCED_MONTH", plan: "reduced", founding: false },
  founding: { label: "Founding member, a year", env: "STRIPE_PRICE_FOUNDING_YEAR", plan: "founding", founding: true },
} as const;
export type PlanKey = keyof typeof PLANS;
export const isPlanKey = (s: unknown): s is PlanKey => typeof s === "string" && s in PLANS;

export const priceFor = (k: PlanKey): string | undefined => process.env[PLANS[k].env] || undefined;

/** Payments are on only when the secret key, the webhook secret and every price are set. */
export const billingConfigured = () =>
  !!process.env.STRIPE_SECRET_KEY && !!process.env.STRIPE_WEBHOOK_SECRET && (Object.keys(PLANS) as PlanKey[]).every((k) => !!priceFor(k));

/** Which plan a Stripe price id belongs to, from the environment. */
export function planOfPrice(priceId: string | null | undefined): PlanKey | null {
  if (!priceId) return null;
  return ((Object.keys(PLANS) as PlanKey[]).find((k) => priceFor(k) === priceId)) ?? null;
}

export interface SubscriptionLike {
  status: string;
  customer: string | { id: string };
  cancel_at_period_end?: boolean;
  ended_at?: number | null;
  current_period_end?: number | null;
  items?: { data: { price?: { id?: string }; current_period_end?: number | null }[] };
  metadata?: Record<string, string> | null;
}

export interface MembershipChange {
  plan: string;
  isFounding: boolean;
  customerId: string;
  /** Access lasts until this moment. */
  endsAt: Date;
}

const ACTIVE = new Set(["active", "trialing", "past_due"]);

/** What a subscription means for the membership row: the plan, and how long the access runs. Null when it names no known plan. */
export function membershipFromSubscription(sub: SubscriptionLike, now = new Date()): MembershipChange | null {
  const price = sub.items?.data[0]?.price?.id;
  const key = planOfPrice(price) ?? (isPlanKey(sub.metadata?.plan) ? sub.metadata!.plan as PlanKey : null);
  if (!key) return null;
  const customerId = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
  const periodEnd = sub.items?.data[0]?.current_period_end ?? sub.current_period_end ?? null;
  // Paid up to the end of the period, whether or not it will renew; once cancelled, to the end of what was paid for.
  let endsAt: Date;
  if (ACTIVE.has(sub.status) && periodEnd) endsAt = new Date(periodEnd * 1000);
  else if (periodEnd) endsAt = new Date(Math.min(periodEnd * 1000, sub.ended_at ? sub.ended_at * 1000 : Infinity));
  else endsAt = sub.ended_at ? new Date(sub.ended_at * 1000) : now;
  return { plan: PLANS[key].plan, isFounding: PLANS[key].founding, customerId, endsAt };
}

/** Founding places left, given how many have been taken. */
export const foundingLeft = (taken: number) => Math.max(0, SITE.foundingPlaces - taken);

/** What a plan is called and costs, for the screen a reader sees before paying. */
export function planSummary(k: PlanKey): { name: string; price: string } {
  const p = SITE.prices;
  return {
    "member-year": { name: "Member", price: `$${p.memberYear} a year` },
    "member-month": { name: "Member", price: `$${p.memberMonth} a month` },
    reduced: { name: "Reduced rate", price: `$${p.reducedMonth} a month` },
    founding: { name: "Founding member", price: `$${p.foundingYear} a year, kept for life` },
  }[k];
}

/** The plan named in a "next" address that leads to checkout, if any. */
export function planInNext(next: string | undefined): PlanKey | null {
  const m = /^\/api\/billing\/checkout\?plan=([a-z-]+)$/.exec(next ?? "");
  return m && isPlanKey(m[1]) ? m[1] : null;
}
