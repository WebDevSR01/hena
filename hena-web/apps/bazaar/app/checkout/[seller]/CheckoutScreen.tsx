"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge, Button, Card, Eyebrow, Field, Page, Price } from "@hena/ui";
import { useCart } from "@/components/CartProvider";
import { getListingsByIds } from "@/lib/api";
import { buildCart, quote } from "@/lib/cart";
import { FEE_SETTINGS } from "@/lib/settings";
import type { CartGroup, FulfilmentChoice, ListingSummary } from "@/lib/types";
import styles from "./checkout.module.css";

/**
 * One seller's checkout.
 *
 * The specification sets out what must be on this screen before the buyer
 * pays: "delivery address or collection, delivery option and cost, platform
 * and buyer fees, total shown before paying, Stripe payment."
 *
 * No payment is taken. The pay control is where the Stripe PaymentIntent is
 * created once the API exists; Stripe stays in test mode until the founder
 * approves a switch-over in writing.
 */
export function CheckoutScreen({ sellerSlug }: { sellerSlug: string }) {
  const { lines, ready } = useCart();
  const [listings, setListings] = useState<Map<string, ListingSummary> | null>(null);
  const [fulfilment, setFulfilment] = useState<FulfilmentChoice | null>(null);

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
        <h1>Checkout</h1>
        <p role="status">Loading…</p>
      </Page>
    );
  }

  const cart = buildCart(lines, listings);
  const group: CartGroup | undefined = cart.groups.find((g) => g.seller.slug === sellerSlug);

  if (!group || group.deliveryOptions.length === 0) {
    return (
      <Page id="main">
        <h1>Checkout</h1>
        <p>
          There is nothing to check out with this seller.{" "}
          <Link href="/cart">Back to cart</Link>
        </p>
      </Page>
    );
  }

  // Default to the first option the whole group supports.
  const chosen: FulfilmentChoice = fulfilment ?? group.deliveryOptions[0];
  const q = quote(group, chosen, FEE_SETTINGS);

  return (
    <Page id="main">
      <div className={styles.head}>
        <Eyebrow>Checkout</Eyebrow>
        <h1 style={{ marginBottom: "var(--space-2)" }}>{group.seller.name}</h1>
        <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "var(--text-muted)" }}>
          {cart.groups.length > 1
            ? `This pays ${group.seller.name} only. Your other ${cart.groups.length - 1} ${
                cart.groups.length === 2 ? "seller checks" : "sellers check"
              } out separately.`
            : "Review and pay."}
        </p>
      </div>

      <div className={styles.layout}>
        <div>
          <section className={styles.step} aria-labelledby="step-fulfilment">
            <div className={styles.stepHead}>
              <h2 className={styles.stepTitle} id="step-fulfilment">
                How would you like it?
              </h2>
            </div>
            <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
              <legend className="hena-sr-only">Delivery or collection</legend>
              <div className={styles.choices}>
                {group.deliveryOptions.map((option) => {
                  const cost = quote(group, option, FEE_SETTINGS).deliveryCost;
                  const on = chosen === option;
                  return (
                    <label
                      key={option}
                      className={`${styles.choice} ${on ? styles.choiceOn : ""}`}
                    >
                      <input
                        type="radio"
                        name="fulfilment"
                        value={option}
                        checked={on}
                        onChange={() => setFulfilment(option)}
                      />
                      <span className={styles.choiceBody}>
                        <span className={styles.choiceTitle}>
                          {option === "delivery" ? "Tracked shipping" : "Local collection"}
                        </span>
                        <span className={styles.choiceNote}>
                          {option === "delivery"
                            ? "Sent within Germany, tracked."
                            : `Collect from ${group.seller.city}. The seller will agree a time with you.`}
                        </span>
                      </span>
                      <span className={styles.choicePrice}>
                        {cost.amount === 0 ? (
                          "Free"
                        ) : (
                          <Price cents={cost.amount} currency={cost.currency} />
                        )}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          </section>

          {chosen === "delivery" ? (
            <section className={styles.step} aria-labelledby="step-address">
              <div className={styles.stepHead}>
                <h2 className={styles.stepTitle} id="step-address">
                  Delivery address
                </h2>
              </div>
              <div className={styles.fields}>
                <div className={styles.wide}>
                  <Field label="Full name" name="name" autoComplete="name" />
                </div>
                <div className={styles.wide}>
                  <Field label="Address" name="line1" autoComplete="address-line1" />
                </div>
                <div className={styles.wide}>
                  <Field
                    label="Address line 2"
                    name="line2"
                    autoComplete="address-line2"
                    hint="Optional"
                  />
                </div>
                <Field label="Postcode" name="postcode" autoComplete="postal-code" />
                <Field label="City" name="city" autoComplete="address-level2" />
                <div className={styles.wide}>
                  <Field
                    label="Country"
                    name="country"
                    autoComplete="country-name"
                    defaultValue="Germany"
                    hint="Delivery is within Germany for now."
                  />
                </div>
              </div>
            </section>
          ) : null}
        </div>

        <Card className={styles.summary} as="aside" aria-labelledby="summary-title">
          <Eyebrow>Order summary</Eyebrow>
          <h2 className={styles.stepTitle} id="summary-title" style={{ marginBottom: "var(--space-4)" }}>
            {q.lines.reduce((n, l) => n + l.quantity, 0)} item
            {q.lines.reduce((n, l) => n + l.quantity, 0) === 1 ? "" : "s"}
          </h2>

          <div className={styles.lines}>
            {q.lines.map((line) => (
              <div key={line.listingId} className={styles.lineRow}>
                <span className={styles.lineName}>
                  {line.quantity} × {line.title}
                </span>
                <Price
                  cents={line.unitPrice.amount * line.quantity}
                  currency={line.unitPrice.currency}
                />
              </div>
            ))}
          </div>

          {/* Every amount the buyer is charged, itemised before they pay. */}
          <dl className={styles.totals}>
            <div>
              <dt>Subtotal</dt>
              <dd>
                <Price cents={q.subtotal.amount} currency={q.subtotal.currency} />
              </dd>
            </div>
            <div>
              <dt>{chosen === "delivery" ? "Tracked shipping" : "Collection"}</dt>
              <dd>
                {q.deliveryCost.amount === 0 ? (
                  "Free"
                ) : (
                  <Price cents={q.deliveryCost.amount} currency={q.deliveryCost.currency} />
                )}
              </dd>
            </div>
            <div>
              <dt>Buyer fee ({(q.fees.buyerFeeBps / 100).toFixed(2).replace(/\.?0+$/, "")}%)</dt>
              <dd>
                <Price cents={q.buyerFee.amount} currency={q.buyerFee.currency} />
              </dd>
            </div>
            <div className={styles.grand}>
              <dt>Total</dt>
              <dd>
                <Price cents={q.total.amount} currency={q.total.currency} />
              </dd>
            </div>
          </dl>

          {/* Shown because the specification asks for "platform and buyer
              fees" before paying. It is not added to the buyer's total; it
              comes out of the seller's share. */}
          <p className={styles.sellerNet}>
            HENA commission of {(q.fees.platformFeeBps / 100).toFixed(2).replace(/\.?0+$/, "")}% (
            <Price cents={q.platformFee.amount} currency={q.platformFee.currency} />) is deducted
            from the seller, not added to your total.
          </p>

          <div className={styles.pay}>
            <Button block disabled>
              Pay <Price cents={q.total.amount} currency={q.total.currency} />
            </Button>
          </div>

          <p className={styles.hold}>
            Your items are held for {q.fees.reservationMinutes} minutes once payment starts. If
            payment is not completed they go back on sale.
          </p>
          <p className={styles.testNote}>
            <Badge tone="caution">Preview</Badge> No payment is taken. Card payment, Apple Pay and
            Google Pay are connected once the payment service is live.
          </p>
        </Card>
      </div>
    </Page>
  );
}
