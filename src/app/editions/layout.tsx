import "@fontsource/newsreader/400.css";
import "@fontsource/newsreader/400-italic.css";
import "@fontsource/newsreader/500.css";
import "../../styles/editions.css";
import { EdHeader } from "../../components/editions/EdHeader";

export const metadata = { title: { default: "Visarga Editions", template: "%s · Visarga Editions" }, description: "Find every manuscript of a Sanskrit work." };

export default function EditionsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="ed-shell">
      <EdHeader />
      {children}
    </div>
  );
}
