import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Badge, Button, Card, Cluster, Eyebrow, Grid, Page, Price, Stack } from "@hena/ui";
import { AddToCart } from "@/components/AddToCart";
import { ListingArt } from "@/components/ListingArt";
import { ListingCard } from "@/components/ListingCard";
import { getListing, getSimilar } from "@/lib/api";
import styles from "./listing.module.css";

type Params = { slug: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const listing = await getListing(slug);
  return listing ? { title: listing.title, description: listing.description } : {};
}

/** Wording from the approved listing pages in the legacy design. */
const conditionLabel: Record<string, string> = {
  new: "New",
  excellent: "Very good",
  good: "Good",
  fair: "Fair",
};

/** 120 -> "2 hours"; the wording the approved listing copy used. */
function formatDuration(minutes: number) {
  if (minutes < 60) return `${minutes} minutes`;
  const hours = minutes / 60;
  const text = Number.isInteger(hours) ? String(hours) : hours.toFixed(1);
  return `${text} hour${hours === 1 ? "" : "s"}`;
}

const deliveryLabel: Record<string, string> = {
  delivery: "Tracked shipping",
  collection: "Local collection",
  both: "Ship or collect",
};

export default async function ListingPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const listing = await getListing(slug);
  if (!listing) notFound();

  const similar = await getSimilar(listing);
  const soldOut = listing.state === "sold_out";
  const hero = listing.images[0];

  return (
    <Page id="main">
      {/* The approved breadcrumb is Bazaar / this item, not a category path. */}
      <nav className={styles.crumbs} aria-label="Breadcrumb">
        <Link href="/listings">Bazaar</Link>
        <span aria-hidden="true"> / </span>
        <span>{listing.title}</span>
      </nav>

      <article className={styles.layout}>
        <div className={styles.art}>
          <div className={styles.main}>
            <ListingArt art={hero.art} title={hero.alt} />
          </div>
          {listing.images.length > 1 ? (
            <div className={styles.thumbs}>
              {listing.images.map((img) => (
                <div key={img.id} className={styles.thumb}>
                  <ListingArt art={img.art} title={img.alt} />
                </div>
              ))}
            </div>
          ) : null}
        </div>

        <div className={styles.copy}>
          <Eyebrow>{listing.category.name}</Eyebrow>
          <h1>{listing.title}</h1>

          <p className={styles.price}>
            <Price cents={listing.price.amount} currency={listing.price.currency} />
          </p>

          {soldOut || listing.openToTrades ? (
            <Cluster gap="2" style={{ marginBottom: "var(--space-4)" }}>
              {soldOut ? <Badge tone="critical">Sold out</Badge> : null}
              {listing.openToTrades ? <Badge tone="accent">Open to trades</Badge> : null}
            </Cluster>
          ) : null}

          {/* Location / Condition / Delivery, in the approved order, then
              whatever else the listing carries. */}
          <dl className={styles.facts}>
            <div>
              <dt>Location</dt>
              <dd>{listing.city}</dd>
            </div>
            {listing.condition ? (
              <div>
                <dt>Condition</dt>
                <dd>{conditionLabel[listing.condition]}</dd>
              </div>
            ) : null}
            <div>
              <dt>Delivery</dt>
              <dd>
                {deliveryLabel[listing.delivery]}
                {listing.deliveryCost ? (
                  <>
                    {" · "}
                    <Price
                      cents={listing.deliveryCost.amount}
                      currency={listing.deliveryCost.currency}
                    />
                  </>
                ) : null}
              </dd>
            </div>
            {listing.kind === "goods" && listing.stock != null ? (
              <div>
                <dt>Availability</dt>
                <dd>{soldOut ? "Sold out" : `${listing.stock} available`}</dd>
              </div>
            ) : null}
            {listing.service ? (
              <>
                <div>
                  <dt>Duration</dt>
                  <dd>{formatDuration(listing.service.durationMinutes)}</dd>
                </div>
                <div>
                  <dt>Where</dt>
                  <dd>
                    {listing.service.location === "online" ? "Online" : `In person, ${listing.city}`}
                  </dd>
                </div>
                <div>
                  <dt>Group size</dt>
                  <dd>Up to {listing.service.capacity}</dd>
                </div>
              </>
            ) : null}
            {listing.attributes.map((a) => (
              <div key={a.label}>
                <dt>{a.label}</dt>
                <dd>{a.value}</dd>
              </div>
            ))}
          </dl>

          <p className={styles.description}>{listing.description}</p>

          <div className={styles.actions}>
            {listing.kind === "service" ? (
              <Cluster>
                <Button disabled={soldOut}>Request a session</Button>
                {listing.openToTrades && !soldOut ? (
                  <Button tone="quiet">Propose a trade</Button>
                ) : null}
                <Button tone="quiet">Save</Button>
              </Cluster>
            ) : (
              <>
                <AddToCart
                  listingId={listing.id}
                  title={listing.title}
                  stock={listing.stock}
                  soldOut={soldOut}
                />
                <Cluster style={{ marginTop: "var(--space-3)" }}>
                  {listing.openToTrades && !soldOut ? (
                    <Button tone="quiet">Propose a trade</Button>
                  ) : null}
                  <Button tone="quiet">Save</Button>
                </Cluster>
              </>
            )}
          </div>

          <Card className={styles.seller}>
            <Stack gap="2">
              <Eyebrow>Sold by</Eyebrow>
              <p className={styles.sellerName}>
                {listing.seller.name}
                {listing.seller.verified ? (
                  <>
                    {" "}
                    <Badge tone="positive">Verified</Badge>
                  </>
                ) : null}
              </p>
              <p className={styles.rating}>
                {listing.seller.rating != null
                  ? `${listing.seller.rating.toFixed(1)} out of 5 from ${listing.seller.ratingCount} reviews · ${listing.seller.city}`
                  : `No reviews yet · ${listing.seller.city}`}
              </p>
            </Stack>
          </Card>

          <p className={styles.report}>
            <Button tone="bare">Report this listing</Button>
          </p>
        </div>
      </article>

      {similar.length ? (
        <section className={styles.similar}>
          <div className={styles.similarHead}>
            <h2 style={{ margin: 0 }}>Similar items</h2>
          </div>
          <Grid min="15rem">
            {similar.map((l) => (
              <ListingCard key={l.id} listing={l} />
            ))}
          </Grid>
        </section>
      ) : null}
    </Page>
  );
}
