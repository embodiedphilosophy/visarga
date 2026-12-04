import type { Metadata } from "next";
export const metadata: Metadata = { title: "Weekly verse" };
export default function Verse() {
  return (
    <>
      <p className="deskeye">Readers</p>
      <h1>Weekly verse</h1>
      <p className="desklead">One verse, in Sanskrit and English, sent to the weekly-verse list.</p>
      <div className="deskcard deskform">
        <span className="desktag desktag--later">Opens at launch</span>
        <label>Verse<textarea rows={4} disabled /></label>
        <label>Note<textarea rows={3} disabled /></label>
        <button className="deskbtn" disabled>Send</button>
      </div>
    </>
  );
}
