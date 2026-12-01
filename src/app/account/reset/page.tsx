import type { Metadata } from "next";
import Link from "next/link";
import { ResetForm } from "../../../components/ResetForm";
import { authConfigured } from "../../../lib/auth";

export const metadata: Metadata = { title: "Choose a new password" };
export const dynamic = "force-dynamic";

export default async function ResetPage({ searchParams }: { searchParams: Promise<{ token?: string; error?: string }> }) {
  const { token, error } = await searchParams;
  return (
    <div className="wrap page">
      <p className="eye">Account</p>
      {!authConfigured() ? (
        <p className="lead">Accounts open soon.</p>
      ) : token && !error ? (
        <ResetForm token={token} />
      ) : (
        <>
          <h1 className="h1">That link does not work</h1>
          <p className="lead">It may have expired or already been used. <Link href="/account">Ask for a new one</Link>.</p>
        </>
      )}
    </div>
  );
}
