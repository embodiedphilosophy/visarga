import type { Metadata } from "next";
import { HomePage } from "../../components/pages/HomePage";

/** The home page as it will look at launch. Not indexed. */
export const metadata: Metadata = { title: "Home (launch preview)", robots: { index: false } };

export default function Home() {
  return <HomePage />;
}
