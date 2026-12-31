"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/**
 * A masthead link that knows whether you are on it.
 *
 * The live site marks the section you are in with a gold rule under the
 * link and sets it bold: `.mast nav a.active { border-color: var(--gold);
 * font-weight: 700 }`. Both, not just the colour - the gold measures
 * 2.97:1 against the page, under the 3:1 WCAG asks of a boundary, so on its
 * own it would not be a reliable mark. The weight carries it; the gold
 * makes it quick to find.
 *
 * aria-current="page" rather than a class, because it is the same fact and
 * a screen reader announces it. The stylesheet selects on the attribute.
 *
 * A client component only because it needs the path; it renders nothing
 * else and holds no state.
 */
export function NavLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  // A section counts as current from its own page down: /listings stays
  // marked while you are reading /listings/lotus-cup. "/" would otherwise
  // match everything, so it has to be exact.
  const current = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link href={href} className={className} aria-current={current ? "page" : undefined}>
      {children}
    </Link>
  );
}
