import type { Metadata } from "next";
import { countAll } from "../../../lib/corpus";
import { liveItems, shelfCategories, todoRows } from "../../../lib/shelf";
import { ShelfTabs } from "../../../components/ShelfTabs";
import { ShelfBrowser } from "../../../components/ShelfBrowser";

export const metadata: Metadata = { title: "Texts still to do" };
export const revalidate = 60;

export default async function Todo() {
  const rows = await todoRows();
  const done = (await liveItems()).length;
  return (
    <>
      <section className="page-head wrap">
        <p className="eye">Texts</p>
        <h1 className="h1">Still to do</h1>
        <p className="lead">What is on the list, in the order it will be taken up. Every text has a page already; the reading comes when the translation does.</p>
        <ShelfTabs current="todo" done={done} todo={countAll() - done} />
      </section>
      <div className="wrap section">
        <ShelfBrowser rows={rows} categories={shelfCategories()} orderLabel="Order of work" />
      </div>
    </>
  );
}
