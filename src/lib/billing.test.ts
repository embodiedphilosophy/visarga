import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { billingConfigured, membershipFromSubscription, planOfPrice } from "./billing";

const ENV = { STRIPE_SECRET_KEY: "sk_test", STRIPE_WEBHOOK_SECRET: "whsec", STRIPE_PRICE_MEMBER_YEAR: "price_y", STRIPE_PRICE_MEMBER_MONTH: "price_m", STRIPE_PRICE_REDUCED_MONTH: "price_r", STRIPE_PRICE_FOUNDING_YEAR: "price_f" };
const saved: Record<string, string | undefined> = {};
beforeEach(() => { for (const [k, v] of Object.entries(ENV)) { saved[k] = process.env[k]; process.env[k] = v; } });
afterEach(() => { for (const k of Object.keys(ENV)) { if (saved[k] === undefined) delete process.env[k]; else process.env[k] = saved[k]; } });

const sub = (over: Record<string, unknown> = {}) => ({ status: "active", customer: "cus_1", items: { data: [{ price: { id: "price_y" }, current_period_end: 1800000000 }] }, ...over });

describe("membership payments", () => {
  it("is on only when the key, the webhook secret and every price are set", () => {
    expect(billingConfigured()).toBe(true);
    delete process.env.STRIPE_PRICE_FOUNDING_YEAR;
    expect(billingConfigured()).toBe(false);
  });
  it("knows a plan by its price", () => {
    expect(planOfPrice("price_r")).toBe("reduced");
    expect(planOfPrice("price_unknown")).toBeNull();
  });
  it("gives access to the end of the paid period", () => {
    const m = membershipFromSubscription(sub())!;
    expect(m).toMatchObject({ plan: "member", isFounding: false, customerId: "cus_1" });
    expect(m.endsAt.getTime()).toBe(1800000000 * 1000);
  });
  it("marks a founding member, and keeps access to period end after a cancellation", () => {
    const f = membershipFromSubscription(sub({ items: { data: [{ price: { id: "price_f" }, current_period_end: 1800000000 }] } }))!;
    expect(f).toMatchObject({ plan: "founding", isFounding: true });
    const c = membershipFromSubscription(sub({ status: "canceled", ended_at: 1900000000 }))!;
    expect(c.endsAt.getTime()).toBe(1800000000 * 1000);
  });
  it("ignores a subscription for something else", () => {
    expect(membershipFromSubscription(sub({ items: { data: [{ price: { id: "price_other" } }] } }))).toBeNull();
  });
  it("reads the period end from the subscription itself on older API versions", () => {
    const m = membershipFromSubscription({ status: "active", customer: { id: "cus_2" }, current_period_end: 1700000000, items: { data: [{ price: { id: "price_m" } }] } })!;
    expect(m.customerId).toBe("cus_2");
    expect(m.endsAt.getTime()).toBe(1700000000 * 1000);
  });
});
