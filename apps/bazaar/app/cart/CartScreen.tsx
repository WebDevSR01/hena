"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge, Button, Card, Eyebrow, Page, Price, Stack, buttonClass } from "@hena/ui";
import { ListingArt } from "@/components/ListingArt";
import { useCart } from "@/components/CartProvider";
import { QuantityStepper } from "@/components/QuantityStepper";
import { getListingsByIds } from "@/lib/api";
import { buildCart } from "@/lib/cart";
import type { Cart, ListingSummary } from "@/lib/types";
import styles from "./cart.module.css";

/**
 * The cart is grouped by seller because the specification requires it:
 * "Cart per seller". Each group is its own checkout and its own Stripe
 * transfer, so a buyer holding items from two studios pays twice.
 */
export function CartScreen() {
  const { lines, ready, setQuantity, remove } = useCart();
  const [listings, setListings] = useState<Map<string, ListingSummary> | null>(null);

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    getListingsByIds(lines.map((l) => l.listingId)).then((map) => {
      if (!cancelled) setListings(map);
    });
    return () => {
      cancelled = true;
    };
  }, [lines, ready]);

  if (!ready || !listings) {
    return (
      <Page id="main">
        <div className={styles.frame}>
          <h1>Cart</h1>
          <p className={styles.note} role="status">
            Loading your cart…
          </p>
        </div>
      </Page>
    );
  }

  const cart: Cart = buildCart(lines, listings);
  // A listing can be withdrawn while it sits in a cart; buildCart drops those.
  const droppedCount = lines.length - cart.groups.reduce((n, g) => n + g.lines.length, 0);

  if (cart.groups.length === 0) {
    return (
      <Page id="main">
        <div className={styles.frame}>
        <div className={styles.head}>
          <Eyebrow>Bazaar</Eyebrow>
          <h1 style={{ margin: 0 }}>Cart</h1>
        </div>
        <Card tone="quiet" className={styles.empty}>
          <h2>Your cart is empty</h2>
          <p style={{ marginInline: "auto" }}>
            Nothing held yet. Browse the Object Gallery to start.
          </p>
          <Link href="/listings?kind=goods">Shop goods</Link>
        </Card>
        </div>
      </Page>
    );
  }

  return (
    <Page id="main">
      <div className={styles.frame}>
      <div className={styles.head}>
        <Eyebrow>Bazaar</Eyebrow>
        <h1 style={{ marginBottom: "var(--space-2)" }}>Cart</h1>
        <p className={styles.note} role="status">
          {cart.itemCount} item{cart.itemCount === 1 ? "" : "s"} from{" "}
          {cart.groups.length} seller{cart.groups.length === 1 ? "" : "s"}.
          {cart.groups.length > 1 ? " Each seller is paid separately, so you will check out once per seller." : ""}
        </p>
        {droppedCount > 0 ? (
          <p className={styles.note} role="status">
            {droppedCount} item{droppedCount === 1 ? " was" : "s were"} removed because the
            listing is no longer available.
          </p>
        ) : null}
      </div>

      {cart.groups.map((group) => (
        <section key={group.seller.id} className={styles.group} aria-labelledby={`s-${group.seller.id}`}>
          <div className={styles.groupHead}>
            <div>
              <Eyebrow>Sold by</Eyebrow>
              <h2 className={styles.groupName} id={`s-${group.seller.id}`}>
                {group.seller.name}
                {group.seller.verified ? (
                  <>
                    {" "}
                    <Badge tone="positive">Verified</Badge>
                  </>
                ) : null}
              </h2>
            </div>
            <p className={styles.groupMeta}>
              {group.deliveryOptions.length === 0
                ? "No shared delivery option"
                : group.deliveryOptions
                    .map((o) => (o === "delivery" ? "Tracked shipping" : "Local collection"))
                    .join(" or ")}
            </p>
          </div>

          {group.lines.map((line) => (
            <div key={line.listingId} className={styles.line}>
              <div className={styles.lineArt}>
                <ListingArt art={line.art} />
              </div>
              <div>
                <h3 className={styles.lineTitle}>
                  <Link href={`/listings/${line.slug}`}>{line.title}</Link>
                </h3>
                <p className={styles.lineMeta}>
                  {line.stock <= 3 ? `Only ${line.stock} left` : `${line.stock} available`}
                </p>
                <div className={styles.lineControls}>
                  <QuantityStepper
                    value={line.quantity}
                    max={line.stock}
                    label={line.title}
                    onChange={(next) => setQuantity(line.listingId, next)}
                  />
                  <Button tone="bare" onClick={() => remove(line.listingId)}>
                    Remove<span className="hena-sr-only"> {line.title}</span>
                  </Button>
                </div>
              </div>
              <div className={styles.lineTotal}>
                <Price
                  cents={line.unitPrice.amount * line.quantity}
                  currency={line.unitPrice.currency}
                />
                {line.quantity > 1 ? (
                  <span className={styles.lineUnit}>
                    <Price cents={line.unitPrice.amount} currency={line.unitPrice.currency} /> each
                  </span>
                ) : null}
              </div>
            </div>
          ))}

          <div className={styles.groupFoot}>
            <Stack gap="1">
              <p className={styles.subtotal}>
                Subtotal <Price cents={group.subtotal.amount} currency={group.subtotal.currency} />
              </p>
              <p className={styles.subtotalNote}>Delivery and fees are shown at checkout.</p>
            </Stack>
            {group.deliveryOptions.length === 0 ? (
              <Button disabled>Checkout unavailable</Button>
            ) : (
              <Link href={`/checkout/${group.seller.slug}`} className={buttonClass()}>
                Checkout with {group.seller.name}
              </Link>
            )}
          </div>
        </section>
      ))}
      </div>
    </Page>
  );
}
