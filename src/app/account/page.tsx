import type { Metadata } from "next";
import Link from "next/link";
import { AuthForms } from "../../components/AuthForms";
import { authConfigured } from "../../lib/auth";
import { membershipFor } from "../../lib/membership";
import { currentViewer } from "../../lib/access";
import { placesFor } from "../../lib/progress";
import { metaOf } from "../../components/reader/models";
import { signOutAction } from "./actions";

export const metadata: Metadata = { title: "Your account" };
export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const viewer = await currentViewer();
  const row = viewer ? await membershipFor(viewer.email) : null;
  const places = viewer ? await placesFor(viewer.id) : [];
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
              <form action={signOutAction}><button className="btn btn-outline">Sign out</button></form>
            </p>
          </>
        ) : (
          <AuthForms />
        )}
      </div>
    </>
  );
}
