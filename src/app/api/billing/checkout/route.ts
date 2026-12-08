import { NextResponse } from "next/server";
import Stripe from "stripe";
import { currentViewer } from "../../../../lib/access";
import { SITE } from "../../../../lib/site";
import { billingConfigured, foundingLeft, isPlanKey, priceFor } from "../../../../lib/billing";
import { foundingTaken } from "../../../../lib/billing-db";

export const dynamic = "force-dynamic";

/**
 * Start a Stripe Checkout for a membership. The reader must be signed in, so the membership is tied to their email;
 * a signed-out reader is sent to sign in and comes straight back here (GET) to pay.
 */
async function start(req: Request, plan: unknown) {
  const origin = SITE.url || new URL(req.url).origin;
  const to = (path: string) => NextResponse.redirect(new URL(path, origin), 303);
  if (!billingConfigured()) return to("/join?pay=off");
  if (!isPlanKey(plan)) return to("/join?pay=plan");
  const viewer = await currentViewer();
  if (!viewer) return to(`/account?next=${encodeURIComponent(`/api/billing/checkout?plan=${plan}`)}`);
  if (plan === "founding" && foundingLeft(await foundingTaken()) <= 0) return to("/join?pay=full");
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price: priceFor(plan)!, quantity: 1 }],
    customer_email: viewer.email,
    client_reference_id: viewer.id,
    allow_promotion_codes: true,
    automatic_tax: { enabled: true },
    billing_address_collection: "required",
    subscription_data: { metadata: { plan, email: viewer.email } },
    metadata: { plan, email: viewer.email },
    success_url: `${origin}/account?joined=1`,
    cancel_url: `${origin}/join`,
    // Dress Stripe's hosted page in Visarga's edition style (per session, so the account's other checkouts keep their own
    // look): indigo-deep panel, gold button, square corners, a serif face, and the visarga mark as the icon.
    branding_settings: {
      display_name: SITE.name,
      background_color: "#1F2C5C",
      button_color: "#D9A441",
      border_style: "rectangular",
      font_family: "noto_serif",
      // Stripe fetches the icon itself, so only send it from a public https address (not from local development).
      ...(origin.startsWith("https://") ? { icon: { type: "url" as const, url: `${origin}/brand/visarga-icon.png` } } : {}),
    },
  });
  return NextResponse.redirect(session.url!, 303);
}

export async function POST(req: Request) {
  return start(req, (await req.formData()).get("plan"));
}

export async function GET(req: Request) {
  return start(req, new URL(req.url).searchParams.get("plan"));
}
