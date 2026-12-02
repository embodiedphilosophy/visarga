"use client";

import Link from "next/link";
import { useState } from "react";

export const NAV = [
  { href: "/shelf", label: "Texts" },
  { href: "/search", label: "Search" },
  { href: "/study", label: "Study" },
  { href: "/coming", label: "Coming" },
  { href: "/method", label: "Our method" },
];

/** The main navigation: always visible on wide screens, a menu button under 900px. */
export function NavMenu() {
  const [open, setOpen] = useState(false);
  return (
    <div className="navmenu">
      <button type="button" className="navmenu__toggle" aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen((o) => !o)}>
        {open ? "Close" : "Menu"}
      </button>
      <nav id="main-nav" aria-label="Main" className={`navmenu__nav ${open ? "is-open" : ""}`}>
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} onClick={() => setOpen(false)}>{n.label}</Link>
        ))}
      </nav>
    </div>
  );
}
