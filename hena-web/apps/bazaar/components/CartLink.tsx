"use client";

import Link from "next/link";
import { useCart } from "./CartProvider";
import styles from "./CartLink.module.css";

/**
 * The cart, in the masthead, only once there is something in it.
 *
 * An empty masthead stays the three things it was designed to be - the mark,
 * the way in, and the way to the listings - and a cart with something in it
 * is never more than one click away from any page.
 *
 * A basket rather than a trolley: this is a bazaar of made things, and a
 * supermarket trolley belongs to a different kind of shop. Drawn in strokes
 * of the current colour so it carries the masthead's ink and follows it on
 * hover, and with square ends because nothing in this design is rounded.
 *
 * Renders nothing until `ready`, because the contents live in the browser's
 * own storage and the server cannot know them. Server and first client paint
 * therefore agree on nothing-at-all, and the link appears a moment later
 * rather than flickering through a wrong count.
 */
export function CartLink({ className }: { className?: string }) {
  const { itemCount, ready } = useCart();

  if (!ready || itemCount === 0) return null;

  return (
    <Link href="/cart" className={[styles.link, className].filter(Boolean).join(" ")}>
      <span className={styles.art}>
        <svg
          className={styles.icon}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M8.6 9.2V7.1a3.4 3.4 0 0 1 6.8 0v2.1" />
          <path d="M3.4 9.2h17.2l-1.7 11.4H5.1z" />
          <path d="m9.5 12.5.6 4.8m4.4-4.8-.6 4.8" />
        </svg>
        {/*
          Square, and filled like the Sign in button, so the masthead has one
          way of marking something rather than two. Over 99 it stops counting
          and says so, or a four-figure cart would stretch the badge across
          the row.
        */}
        <span className={styles.count} aria-hidden="true">
          {itemCount > 99 ? "99+" : itemCount}
        </span>
      </span>
      {/*
        The whole accessible name, because the drawing and the badge are both
        hidden from assistive technology: without this the link would announce
        as nothing at all.
      */}
      <span className="hena-sr-only">
        Cart, {itemCount} {itemCount === 1 ? "item" : "items"}
      </span>
    </Link>
  );
}
