"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export interface NavItem { href: string; label: string; badge?: number; admin?: boolean }
export interface NavGroup { title?: string; items: NavItem[]; admin?: boolean }

export function DeskNav({ groups, isAdmin, initials, roleLabel }: { groups: NavGroup[]; isAdmin: boolean; initials: string; roleLabel: string }) {
  const path = usePathname();
  const active = (h: string) => (h === "/desk" ? path === "/desk" : path === h || path.startsWith(`${h}/`));
  const total = groups.flatMap((g) => g.items).reduce((n, i) => n + (i.badge ?? 0), 0);
  return (
    <details className="desknav" open>
      <summary className="desknav__bar">
        <span className="desknav__brand"><span className="desknav__dots" aria-hidden /> VISARGA <small>DESK</small></span>
        <span className="desknav__menu">☰ Menu{total > 0 && <b className="deskbadge">{total}</b>}</span>
      </summary>
      <nav aria-label="Desk" className="desknav__list">
        {groups.filter((g) => isAdmin || !g.admin).map((g, gi) => (
          <div key={gi} className="desknav__group">
            {g.title && <p className="desknav__title">{g.title}</p>}
            {g.items.filter((i) => isAdmin || !i.admin).map((i) => (
              <Link key={i.href} href={i.href} className={active(i.href) ? "is-on" : ""} aria-current={active(i.href) ? "page" : undefined}>
                {i.label}{!!i.badge && <b className="deskbadge">{i.badge}</b>}
              </Link>
            ))}
          </div>
        ))}
        {isAdmin && <p className="desknav__later">Later: Applications · Edition funds · Research gaps</p>}
        <div className="desknav__who">
          <span className="deskavatar">{initials}</span>
          <span>{roleLabel}<br /><Link href="/">View the site</Link></span>
        </div>
      </nav>
    </details>
  );
}
