import { SITE } from "../lib/site";
import { FoundingPage } from "../components/pages/FoundingPage";
import { HomePage } from "../components/pages/HomePage";

/** The sign-up counts on this page refresh every minute. */
export const revalidate = 60;

/** Before launch `/` is the founding page; at launch it becomes the home page. */
export default function Root() {
  return SITE.launched ? <HomePage /> : <FoundingPage />;
}
