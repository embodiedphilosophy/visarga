import { NextResponse } from "next/server";
import Stripe from "stripe";
import { currentViewer } from "../../../../lib/access";
import { absolute, SITE } from "../../../../lib/site";
import { billingConfigured, foundingLeft, isPlanKey, priceFor } from "../../../../lib/billing";
import { foundingTaken } from "../../../../lib/billing-db";

export const dynamic = "force-dynamic";

/** Start a Stripe Checkout for a membership. The reader must be signed in, so the membership is tied to their email. */
export async function POST(req: Request) {
  if (!billingConfigured()) return NextResponse.redirect(absolute("/join?pay=off"), 303);
  const viewer = await currentViewer();
  if (!viewer) return NextResponse.redirect(absolute("/account?next=join"), 303);
  const form = await req.formData();
  const plan = form.get("plan");
  if (!isPlanKey(plan)) return NextResponse.redirect(absolute("/join?pay=plan"), 303);
  if (plan === "founding" && foundingLeft(await foundingTaken()) <= 0) return NextResponse.redirect(absolute("/join?pay=full"), 303);
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price: priceFor(plan)!, quantity: 1 }],
    customer_email: viewer.email,
    client_reference_id: viewer.id,
    allow_promotion_codes: true,
    automatic_tax: { enabled: true },
    subscription_data: { metadata: { plan, email: viewer.email } },
    metadata: { plan, email: viewer.email },
    success_url: absolute("/account?joined=1"),
    cancel_url: absolute("/join"),
  });
  void SITE;
  return NextResponse.redirect(session.url!, 303);
}
