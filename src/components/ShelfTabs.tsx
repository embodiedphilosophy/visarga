import Link from "next/link";

/** The shelf by collection, by what is complete, or by what is still to do. */
export function ShelfTabs({ current, done, todo }: { current: "collections" | "completed" | "todo"; done: number; todo: number }) {
  const tab = (id: string, href: string, label: string) => (
    <Link key={id} href={href} className={`shelf-tab ${current === id ? "is-active" : ""}`} aria-current={current === id ? "page" : undefined}>{label}</Link>
  );
  return (
    <nav className="shelf-tabs" aria-label="Browse the shelf">
      {tab("collections", "/shelf", "By collection")}
      {tab("completed", "/shelf/completed", `Completed · ${done}`)}
      {tab("todo", "/shelf/to-do", `Still to do · ${todo}`)}
    </nav>
  );
}
