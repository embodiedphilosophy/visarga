import { HomePage } from "../components/pages/HomePage";

/** The list of recently added texts follows uploads made on the Desk within a minute. */
export const revalidate = 60;

export default function Root() {
  return <HomePage />;
}
