import { NextResponse } from "next/server";
import Stripe from "stripe";
import { currentViewer } from "../../../../lib/access";
import { SITE } from "../../../../lib/site";
import { billingConfigured } from "../../../../lib/billing";
import { customerIdFor } from "../../../../lib/billing-db";

export const dynamic = "force-dynamic";

/** Send a paying member to Stripe's customer portal, to change their card, switch plan or cancel. */
export async function POST(req: Request) {
  const origin = SITE.url || new URL(req.url).origin;
  const to = (path: string) => NextResponse.redirect(new URL(path, origin), 303);
  const viewer = await currentViewer();
  if (!viewer || !billingConfigured()) return to("/account");
  const customer = await customerIdFor(viewer.email);
  if (!customer) return to("/account?billing=none");
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
  const session = await stripe.billingPortal.sessions.create({ customer, return_url: `${origin}/account` });
  return NextResponse.redirect(session.url, 303);
}
