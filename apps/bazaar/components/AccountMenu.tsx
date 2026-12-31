"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/app/account/actions";
import styles from "./AccountMenu.module.css";

/**
 * The signed-in corner of the masthead: who you are, and what you can reach
 * from anywhere.
 *
 * A disclosure, not a hover menu. Hover menus cannot be opened from a
 * keyboard and open by accident on a touch screen, where there is no hover.
 *
 * `aria-expanded` is what tells a screen reader the state of the button, and
 * it is on the button rather than the panel because the button is what you
 * land on when tabbing.
 */
export function AccountMenu({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();

  /* Any navigation closes it. Without this the panel stays open over the new
     page, because the component is not unmounted by a client-side route
     change. */
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;

    function onKey(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      setOpen(false);
      /* Focus goes back to the button, or it would be lost to the top of the
         document and a keyboard user would have to tab in from the start. */
      button.current?.focus();
    }
    function onPointer(e: PointerEvent) {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    }

    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <div className={styles.wrap} ref={wrap}>
      <button
        ref={button}
        type="button"
        className={styles.trigger}
        aria-expanded={open}
        aria-controls="account-menu"
        onClick={() => setOpen((v) => !v)}
      >
        {name}
        <span className={styles.chevron} aria-hidden="true" />
      </button>

      {/* Kept in the tree and hidden, rather than unmounted, so the sign-out
          form is a real form on the page for anyone reading the markup. */}
      <div className={styles.panel} id="account-menu" hidden={!open}>
        <Link href="/account" className={styles.item}>
          Your account
        </Link>
        <Link href="/account/privacy" className={styles.item}>
          Privacy and data
        </Link>
        <form action={signOut}>
          <button type="submit" className={styles.signOut}>
            Sign out
          </button>
        </form>
      </div>
    </div>
  );
}
