import Link from "next/link";
import styles from "./AccountNav.module.css";

const pages = [
  { href: "/account", label: "Profile" },
  { href: "/account/privacy", label: "Privacy and data" },
];

export function AccountNav({ current }: { current: string }) {
  return (
    <nav className={styles.nav} aria-label="Account">
      <ul className={styles.list}>
        {pages.map((p) => (
          <li key={p.href}>
            <Link
              href={p.href}
              className={p.href === current ? styles.on : undefined}
              aria-current={p.href === current ? "page" : undefined}
            >
              {p.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
