import type { Metadata } from "next";
import { currentViewer } from "../../../../lib/access";
import { grantedEmails } from "../../../../lib/membership";
import { adminEmails } from "../../../../lib/roles";
import { maskEmail } from "../../../../lib/desk";
export const metadata: Metadata = { title: "Settings" };
const CONN: [string, string[]][] = [
  ["Sign-in (Neon Auth)", ["NEON_AUTH_BASE_URL", "NEON_AUTH_COOKIE_SECRET"]],
  ["Database", ["DATABASE_URL"]],
  ["Payments (Stripe)", ["STRIPE_SECRET_KEY", "STRIPE_WEBHOOK_SECRET"]],
  ["Site address", ["NEXT_PUBLIC_SITE_URL"]],
  ["Email list (Kit)", ["KIT_API_KEY"]],
];
const RULES = ["Texts are free to read, always.", "The site never names the people or organisation behind it.", "Translations are CC BY-SA 4.0.", "Devanāgarī stays marked unproofed until proofed.", "Nothing is called “licence cleared” until confirmed by hand."];
export default async function Settings() {
  const v = await currentViewer();
  if (!v?.isAdmin) return <><p className="deskeye">Admin</p><h1>Settings</h1><p className="desklead">Only the admin can see this.</p></>;
  const admins = adminEmails();
  return (
    <>
      <p className="deskeye">Admin</p>
      <h1>Settings</h1>
      <h2>Connections</h2>
      <table className="desktable"><tbody>
        {CONN.map(([l, keys]) => { const ok = keys.every((k) => !!process.env[k]); return <tr key={l}><td>{l}</td><td><span className={`desktag ${ok ? "desktag--ok" : "desktag--bad"}`}>{ok ? "Connected" : "Not set"}</span></td></tr>; })}
      </tbody></table>
      <h2>Site rules</h2>
      <ul>{RULES.map((r) => <li key={r}>{r}</li>)}</ul>
      <h2>People with access</h2>
      <table className="desktable"><tbody>
        {grantedEmails().map((e) => <tr key={e}><td className="deskmask">{maskEmail(e)}</td><td>{admins.length === 0 || admins.includes(e.toLowerCase()) ? "Admin" : "Editor"}</td></tr>)}
      </tbody></table>
      <p className="desknote">Editors are listed in MEMBER_EMAILS and admins in ADMIN_EMAILS, both set in Vercel. While ADMIN_EMAILS is empty every editor is an admin.</p>
    </>
  );
}
