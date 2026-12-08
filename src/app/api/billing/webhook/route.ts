import { NextResponse } from "next/server";
import Stripe from "stripe";
import { membershipFromSubscription, type SubscriptionLike } from "../../../../lib/billing";
import { saveMembership, updateByCustomer } from "../../../../lib/billing-db";

export const dynamic = "force-dynamic";

/**
 * Stripe tells the site who has paid. The signature is checked first; nothing else is trusted. Events handled:
 * checkout.session.completed (a new member), customer.subscription.updated and .deleted (renewal, change, cancellation).
 */
export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const key = process.env.STRIPE_SECRET_KEY;
  const sig = req.headers.get("stripe-signature");
  if (!secret || !key || !sig || !process.env.DATABASE_URL) return NextResponse.json({ error: "not configured" }, { status: 400 });
  const stripe = new Stripe(key);
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await req.text(), sig, secret);
  } catch {
    return NextResponse.json({ error: "bad signature" }, { status: 400 });
  }
  try {
    if (event.type === "checkout.session.completed") {
      const s = event.data.object as Stripe.Checkout.Session;
      if (s.mode === "subscription" && s.subscription) {
        const sub = (await stripe.subscriptions.retrieve(typeof s.subscription === "string" ? s.subscription : s.subscription.id)) as unknown as SubscriptionLike;
        const m = membershipFromSubscription(sub);
        const email = s.metadata?.email ?? s.customer_details?.email ?? s.customer_email;
        if (m && email) await saveMembership(email, m);
      }
    } else if (event.type === "customer.subscription.updated" || event.type === "customer.subscription.deleted") {
      const sub = event.data.object as unknown as SubscriptionLike;
      const m = membershipFromSubscription(sub);
      if (m) await updateByCustomer(m.customerId, m, event.type === "customer.subscription.deleted" ? "cancelled" : sub.cancel_at_period_end ? "will not renew" : undefined);
    }
  } catch {
    // Stripe retries on a server error, so a failed write is tried again.
    return NextResponse.json({ error: "could not record" }, { status: 500 });
  }
  return NextResponse.json({ received: true });
}
