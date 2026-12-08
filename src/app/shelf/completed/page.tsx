import type { Metadata } from "next";
import { countAll } from "../../../lib/corpus";
import { completedRows, shelfCategories } from "../../../lib/shelf";
import { ShelfTabs } from "../../../components/ShelfTabs";
import { ShelfBrowser } from "../../../components/ShelfBrowser";

export const metadata: Metadata = { title: "Completed texts" };
export const revalidate = 60;

export default async function Completed() {
  const rows = await completedRows();
  return (
    <>
      <section className="page-head wrap">
        <p className="eye">Texts</p>
        <h1 className="h1">Completed</h1>
        <p className="lead">The texts you can read now, newest first. Each is a working draft, improved in dated versions.</p>
        <ShelfTabs current="completed" done={rows.length} todo={countAll() - rows.length} />
      </section>
      <div className="wrap section">
        <ShelfBrowser rows={rows} categories={shelfCategories()} orderLabel="Newest first" />
      </div>
    </>
  );
}
