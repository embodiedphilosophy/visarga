import { NextResponse } from "next/server";
import Stripe from "stripe";
import { currentViewer } from "../../../../lib/access";
import { absolute } from "../../../../lib/site";
import { billingConfigured } from "../../../../lib/billing";
import { customerIdFor } from "../../../../lib/billing-db";

export const dynamic = "force-dynamic";

/** Send a paying member to Stripe's customer portal, to change their card, switch plan or cancel. */
export async function POST() {
  const viewer = await currentViewer();
  if (!viewer || !billingConfigured()) return NextResponse.redirect(absolute("/account"), 303);
  const customer = await customerIdFor(viewer.email);
  if (!customer) return NextResponse.redirect(absolute("/account?billing=none"), 303);
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
  const session = await stripe.billingPortal.sessions.create({ customer, return_url: absolute("/account") });
  return NextResponse.redirect(session.url, 303);
}
