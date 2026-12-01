import Link from "next/link";
import type { Metadata } from "next";
import { SITE } from "../../lib/site";
import { countOnList, isConfigured } from "../../lib/waitlist";
import { WaitlistForm } from "../../components/WaitlistForm";

/** The sign-up counts on this page refresh every minute. */
export const revalidate = 60;

export const metadata: Metadata = { title: "Membership" };

const OPEN = [
  "Sanskrit in Devanāgarī and transliteration",
  "The English translation of every sūtra or verse",
  "The author’s commentary in English",
  "Variant readings of the manuscripts",
  "Short notes needed to follow the text",
  "Version history, permanent links and citations",
  "A free account to save your place; the weekly verse",
];
const MEMBERS = [
  "Word by word: every word with its form, stem or root, and sense",
  "The lexicon: key terms traced across every text",
  "Editorial readings: an analysis essay on each sūtra or passage",
  "Why each rendering: the alternatives weighed, and the choice made",
  "Study guides: questions, argument maps and glossaries for each text",
  "Compare any two versions; search the Sanskrit",
  "Private notes and highlights; PDF and flashcard exports; the monthly Notebook",
];

export default async function Join() {
  const open = isConfigured();
  const claimed = await countOnList("founding");
  const left = claimed === null ? null : Math.max(0, SITE.foundingPlaces - claimed);
  const p = SITE.prices;
  return (
    <>
      <section className="page-head wrap">
        <p className="eye">Membership</p>
        <h1 className="h1">The text is free. Membership is the close reading.</h1>
        <p className="lead">One membership opens the study materials for every text on Visarga, now and as new texts arrive.</p>
        <p className="notice">Membership opens {SITE.launchLabel.replace("Opening ", "in ")}. Until then you can reserve a founding place or join the weekly verse below.</p>
      </section>

      <section className="wrap section">
        <div className="plans">
          <div className="plan"><p className="eye">Reader</p><p className="plan__price">Free</p><p>Every text, a free account to save your place and keep notes, and the weekly verse.</p></div>
          <div className="plan"><p className="eye">Member</p><p className="plan__price">${p.memberYear} <span>a year or ${p.memberMonth} a month</span></p><p>All study materials for every text, the monthly Notebook, private notes and exports.</p></div>
          <div className="plan" id="reduced"><p className="eye">Reduced rate</p><p className="plan__price">${p.reducedMonth} <span>a month</span></p><p>Everything members get. For students and anyone on a low income. We don’t ask for proof.</p></div>
          <div className="plan plan--founding"><p className="eye">Founding member</p><p className="plan__price">${p.foundingYear} <span>a year, kept for life{left === null ? "" : ` · ${left} of ${SITE.foundingPlaces} left`}</span></p><p>Everything members get, at the founding price for as long as you stay. <Link href="/founding">Reserve a place →</Link></p></div>
          <div className="plan"><p className="eye">Gift</p><p className="plan__price">${p.giftYear}</p><p>One year of membership for someone else. Teachers often buy these for a class.</p></div>
        </div>
        <div className="joinbox">
          <p className="eye">Reserve a founding place</p>
          <WaitlistForm list="founding" button="Reserve my founding place" open={open} note="Founding places open soon. Check back shortly." />
          <p className="meta">We will email you when membership opens. Nothing is charged until then.</p>
        </div>
      </section>

      <section className="band">
        <div className="wrap section">
          <p className="eye">What’s open, what members get</p>
          <h2 className="h2">Paywalls never cover the text itself</h2>
          <div className="two-col">
            <div><p className="eye eye-blue">Open to everyone</p><ul className="plain">{OPEN.map((x) => <li key={x}>{x}</li>)}</ul></div>
            <div><p className="eye">Members</p><ul className="plain">{MEMBERS.map((x) => <li key={x}>{x}</li>)}</ul></div>
          </div>
          <p className="meta">Every members’ item opens with a short preview, so you can see what you would be getting before you join.</p>
        </div>
      </section>

      <section className="wrap section two-col">
        <div>
          <p className="eye">For teachers</p>
          <h2 className="h3">Teaching a Visarga text? Your membership is free.</h2>
          <p>Tell us the course and the text. You can also buy gift years for your students in one order.</p>
          <WaitlistForm list="teacher-membership" button="Ask for a teacher’s membership" open={open} note="Teacher memberships open with launch." />
        </div>
        <div className="faq-stack">
          <details open><summary>Can I cancel?</summary><p>Any time, from your account. You keep access to the end of the period you paid for.</p></details>
          <details open><summary>Who handles payment?</summary><p>A merchant of record sells memberships on Visarga’s behalf and handles VAT and sales tax. Its name appears on your statement.</p></details>
          <details open><summary>What happens to the money?</summary><p>It pays for hosting, Sanskrit proofreading and the next text. See <Link href="/coming">what is coming</Link>.</p></details>
        </div>
      </section>
    </>
  );
}
