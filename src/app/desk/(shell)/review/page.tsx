import type { Metadata } from "next";
export const metadata: Metadata = { title: "Review queue" };
export default function Review() {
  return (
    <>
      <p className="deskeye">Texts</p>
      <h1>Review queue</h1>
      <p className="desklead">Readers’ suggested corrections and notes will arrive here, one decision each: accept, decline or ask for more.</p>
      <div className="deskcard"><span className="desktag desktag--later">Opens at launch</span><p className="deskempty">Nothing is collected yet, because the study layer is not open to readers. When it opens, each suggestion shows the passage, the proposed change and who sent it.</p></div>
    </>
  );
}
