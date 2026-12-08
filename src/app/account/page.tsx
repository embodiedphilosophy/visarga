import type { Metadata } from "next";
import Link from "next/link";
import { AuthForms } from "../../components/AuthForms";
import { authConfigured } from "../../lib/auth";
import { membershipFor } from "../../lib/membership";
import { currentViewer } from "../../lib/access";
import { placesFor } from "../../lib/progress";
import { metaOf } from "../../components/reader/models";
import { signOutAction } from "./actions";
import { safeNext } from "../../lib/nextpath";
import { billingConfigured, planInNext, planSummary } from "../../lib/billing";

export const metadata: Metadata = { title: "Your account" };
export const dynamic = "force-dynamic";

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ joined?: string; billing?: string; next?: string }> }) {
  const sp = await searchParams;
  const viewer = await currentViewer();
  const row = viewer ? await membershipFor(viewer.email) : null;
  const places = viewer ? await placesFor(viewer.id) : [];
  const next = sp.next ? safeNext(sp.next) : undefined;
  const joining = !viewer && authConfigured() ? planInNext(next) : null;
  if (joining) {
    const plan = planSummary(joining);
    return (
      <div className="wrap page joining">
        <p className="eye">Join Visarga</p>
        <h1 className="h1">First, create your account</h1>
        <ol className="steps" aria-label="Steps to join">
          <li className="steps__now"><span>1</span> Your account</li>
          <li><span>2</span> Payment, on Stripe</li>
          <li><span>3</span> Start reading</li>
        </ol>
        <div className="joining__plan">
          <p className="eye">You chose</p>
          <p className="joining__name">{plan.name} · {plan.price}</p>
          <p className="meta"><Link href="/join">Change plan</Link></p>
        </div>
        <p className="lead">Membership belongs to your email address, so you need an account before you pay. It takes a minute, and you will go straight on to payment.</p>
        <AuthForms next={next} initialMode="up" toPayment />
        <p className="meta">Your card details go to Stripe, never to this site. You can cancel any time from your account.</p>
      </div>
    );
  }
  return (
    <>
      <div className="wrap page">
        <p className="eye">Account</p>
        {!authConfigured() ? (
          <>
            <h1 className="h1">Accounts open soon</h1>
            <p className="lead">Everything in the texts is open without an account. Free accounts, to save your place, and membership open with the library.</p>
            <p><Link href="/join" className="btn btn-indigo">See membership</Link></p>
          </>
        ) : viewer ? (
          <>
            <h1 className="h1">Your account</h1>
            <p className="lead">Signed in as {viewer.email}.</p>
            {sp.joined && <p role="status" className="notice">Thank you. Your membership is being set up and will appear here within a minute; refresh if it has not.</p>}
            {sp.billing === "none" && <p role="status" className="notice">There is no paid membership to manage on this account.</p>}
            <p>{viewer.isMember ? `You have the study layer${row ? ` (${row.plan}${row.isFounding ? ", founding member" : ""})` : ""}.` : "You have a free account. The study layer is for members."}</p>
            {places.length > 0 && (
              <section aria-label="Pick up where you left off">
                <h2 className="h3">Pick up where you left off</h2>
                <ul className="plain-list">
                  {places.map((p) => {
                    const m = metaOf(p.slug);
                    return m ? <li key={p.slug}><Link href={`/t/${p.slug}/${p.key}`}>{m.title}, {m.position(p.key).replace(/ of \d+$/, "")}</Link></li> : null;
                  })}
                </ul>
              </section>
            )}
            <p className="joinband__actions">
              {viewer.isEditor && <Link href="/desk" className="btn btn-outline">Desk</Link>}
              {!viewer.isMember && <Link href="/join" className="btn btn-gold">Join · see plans</Link>}
              {billingConfigured() && row && <form action="/api/billing/portal" method="post"><button className="btn btn-outline">Manage billing</button></form>}
              <form action={signOutAction}><button className="btn btn-outline">Sign out</button></form>
            </p>
          </>
        ) : (
          <AuthForms next={next} />
        )}
      </div>
    </>
  );
}
