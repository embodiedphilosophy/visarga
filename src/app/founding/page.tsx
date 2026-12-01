import type { Metadata } from "next";
import { FoundingPage } from "../../components/pages/FoundingPage";

export const metadata: Metadata = { title: "Founding membership" };

/** The sign-up counts on this page refresh every minute. */
export const revalidate = 60;

export default function Founding() {
  return <FoundingPage />;
}
