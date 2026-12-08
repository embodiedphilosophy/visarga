# Setting up membership payments (Stripe)

The code is built and switched off. It turns on by itself when all six settings below are present in Vercel
(Settings → Environment Variables, for Production and Preview). Until then the Join page shows the waiting list as before.

## In Stripe (use test mode first)

1. Create four **Products** with a recurring **Price** each:
   - Member, $80 every year
   - Member, $8 every month
   - Reduced rate, $4 every month
   - Founding member, $60 every year
2. Turn on **Stripe Tax** (Settings → Tax) and add your tax registrations where you must collect.
3. Turn on the **Customer portal** (Settings → Billing → Customer portal): allow cancelling and updating the card.
4. Add a **webhook endpoint**: `https://visarga.vercel.app/api/billing/webhook`, with these events:
   `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`.
   Copy its signing secret.

## In Vercel

| Name | Value |
|---|---|
| `STRIPE_SECRET_KEY` | the secret key (`sk_test_…`, later `sk_live_…`) |
| `STRIPE_WEBHOOK_SECRET` | the webhook's signing secret (`whsec_…`) |
| `STRIPE_PRICE_MEMBER_YEAR` | the price id (`price_…`) of Member, a year |
| `STRIPE_PRICE_MEMBER_MONTH` | the price id of Member, a month |
| `STRIPE_PRICE_REDUCED_MONTH` | the price id of the Reduced rate |
| `STRIPE_PRICE_FOUNDING_YEAR` | the price id of Founding member |

Enter the keys yourself in Vercel; never paste them in chat. Then redeploy (an empty commit does it).

## What it does

- Join page: signed-in readers choose a plan and go to Stripe Checkout. Founding stops being offered when `SITE.foundingPlaces` are taken.
- The webhook writes the `memberships` row (plan, founding flag, Stripe customer id, access until the end of the paid period).
  Renewals extend it; a cancelled membership keeps access to the end of the period paid for.
- Account page: "Manage billing" opens Stripe's portal (change card, switch plan, cancel).
- Editors and anyone in `MEMBER_EMAILS` stay members regardless.

## Test it

With test keys, buy a plan with card `4242 4242 4242 4242`, any future date and CVC. Your account page should then say you have the study layer.
Cancel in the portal and check access continues to the end of the period.
