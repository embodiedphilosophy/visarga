"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [["Finder", "/editions", ""], ["Workbench", "/editions/workbench", "/editions/workbench"], ["School", "/editions/school", "/editions/school"]] as const;

export function EdNav() {
  const path = usePathname() ?? "";
  const on = (href: string, prefix: string) => (prefix ? path.startsWith(prefix) : path === "/editions" || (path.startsWith("/editions") && !path.startsWith("/editions/workbench") && !path.startsWith("/editions/school")));
  return (
    <nav className="ed-nav" aria-label="Editions">
      {ITEMS.map(([label, href, prefix]) => <Link key={label} href={href} className={on(href, prefix) ? "is-on" : undefined} aria-current={on(href, prefix) ? "page" : undefined}>{label}</Link>)}
    </nav>
  );
}
