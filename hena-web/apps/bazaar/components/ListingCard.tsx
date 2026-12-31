import Link from "next/link";
import { Badge, Card, Cluster, Eyebrow, Price } from "@hena/ui";
import type { ListingSummary } from "@/lib/types";
import { ListingArt } from "./ListingArt";
import { CONDITION_LABELS, FULFILMENT_LABELS } from "@/lib/labels";
import styles from "./ListingCard.module.css";

export function ListingCard({ listing }: { listing: ListingSummary }) {
  const image = listing.images[0];
  const soldOut = listing.state === "sold_out";

  return (
    <Card as="article" className={styles.card}>
      <div className={styles.thumb}>
        <ListingArt art={image.art} />
      </div>

      <Eyebrow>{FULFILMENT_LABELS[listing.delivery]}</Eyebrow>

      <h3 className={styles.title}>
        {/* The whole card is the target; the link text stays the title alone. */}
        <Link href={`/listings/${listing.slug}`} className={styles.link}>
          {listing.title}
        </Link>
      </h3>

      <p className={styles.seller}>
        {listing.city}
        {listing.condition ? ` · ${CONDITION_LABELS[listing.condition]}` : ""} ·{" "}
        {listing.seller.name}
      </p>

      <div className={styles.meta}>
        <Cluster between>
          <span className={`${styles.price} ${soldOut ? styles.sold : ""}`}>
            <Price cents={listing.price.amount} currency={listing.price.currency} />
          </span>
          <Cluster gap="2">
            {soldOut ? <Badge tone="critical">Sold out</Badge> : null}
            {listing.openToTrades && !soldOut ? <Badge tone="accent">Trades</Badge> : null}

          </Cluster>
        </Cluster>
      </div>
    </Card>
  );
}
