"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@hena/ui";
import { useCart } from "./CartProvider";
import { QuantityStepper } from "./QuantityStepper";
import styles from "./AddToCart.module.css";

/**
 * Quantity is capped at the stock the listing reports, which is the
 * specification's rule: "Adds it to the cart. [Quantity limited by stock.]"
 * The server must enforce it again at reservation — stock moves between the
 * page loading and the buyer deciding.
 */
export function AddToCart({
  listingId,
  title,
  stock,
  soldOut,
}: {
  listingId: string;
  title: string;
  stock: number | null;
  soldOut: boolean;
}) {
  const { add, lines } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const inCart = lines.find((l) => l.listingId === listingId)?.quantity ?? 0;
  const remaining = Math.max(0, (stock ?? 1) - inCart);
  /* What this control may still add: the stock, less whatever is already in
     the cart. */
  const cap = Math.max(1, remaining);
  /* Adding some of the stock lowers the cap, which can leave the chosen
     number above it. Clamped on render rather than in an effect, so the
     control can never show a number it would refuse to add. */
  const chosen = Math.min(quantity, cap);

  if (soldOut) {
    return <Button disabled>Sold out</Button>;
  }

  if (remaining === 0) {
    return (
      <p className={styles.added} role="status">
        All {stock} in your cart. <Link href="/cart">View cart</Link>
      </p>
    );
  }

  return (
    <div>
      <div className={styles.row}>
        {cap > 1 ? (
          <QuantityStepper value={chosen} max={cap} label={title} onChange={setQuantity} />
        ) : null}
        <Button
          onClick={() => {
            add(listingId, chosen);
            setAdded(true);
            /* Back to one: these are in the cart now, so the next press
               should not silently add the same number again. */
            setQuantity(1);
          }}
        >
          Add to cart
        </Button>
      </div>
      {/*
        Why the plus button stops early.
        The listing says how many exist; this says how many you may still
        add. Without it the control looks broken: the facts read "3
        available" while plus refuses to go past 2.
      */}
      {inCart > 0 ? (
        <p className={styles.note}>
          {inCart} already in your cart. {remaining} more available.
        </p>
      ) : null}
      {added ? (
        <p className={styles.added} role="status">
          Added. <Link href="/cart">View cart</Link>
        </p>
      ) : null}
    </div>
  );
}
