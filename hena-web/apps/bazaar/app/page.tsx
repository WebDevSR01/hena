import Link from "next/link";
import Image from "next/image";
import { Bleed, Card, Eyebrow, Grid, Page, Price } from "@hena/ui";
import { ListingCard } from "@/components/ListingCard";
import { getCategories, getFeatured, getListings } from "@/lib/api";
import styles from "./home.module.css";

/**
 * The hero artwork, in one place so it can be swapped in one line.
 *
 * Change COURT_ART to any entry in the list below. Each carries its own
 * dimensions and its own alt text, because the two travel with the picture:
 * next/image needs the real pixel size to reserve the space before the file
 * arrives, and the alt has to describe whichever picture is actually there.
 *
 * Nothing is deleted when you switch. The drawing this replaced is still in
 * public/brand/colonnade.svg and still listed here, so putting it back is a
 * single edit with no hunting for the file or rewriting the alt.
 */
const COURT_ARTWORK = {
  /** A painted bazaar: two pairs of hands meeting over the goods. */
  exchange: {
    src: "/brand/market-exchange.jpg",
    width: 1536,
    height: 1024,
    alt: "Two pairs of hands meeting across a sunlit market table, one offering a lotus-painted bowl, the other a folded woven cloth.",
  },
  /** The lotus-column drawing that opened the site before. */
  colonnade: {
    src: "/brand/colonnade.svg",
    width: 720,
    height: 480,
    alt: "Lotus columns frame an ochre sun above the river.",
  },
} as const;

/** The one in use. Swap the key to change the hero. */
const COURT_ART = COURT_ARTWORK.exchange;

/**
 * The Market Court.
 *
 * Copy and structure follow the founder-accepted gateway in the legacy
 * repository (public/gateway/index.html), not the role-flow prototype, which
 * is a behaviour demo with its own unrelated styling.
 */
export default async function Home() {
  const [featured, categories, services] = await Promise.all([
    getFeatured(5),
    getCategories(),
    getListings({ kind: "service", perPage: 2 }),
  ]);

  return (
    <Page id="main">
      {/* Bleed, not a bare <section>: it carries @hena/ui's own `.page >
          .bleed` rule, which outranks `.page > *` instead of tying with it.
          See the note in home.module.css. */}
      <Bleed className={styles.court} aria-labelledby="court-title">
        <div className={styles.courtCopy}>
          <Eyebrow className={styles.kicker}>Commerce · Culture · Community</Eyebrow>
          <h1 id="court-title">
            HENA
            <br />
            <em>Bazaar</em>
          </h1>
          <p className={styles.lede}>Good things bring us together.</p>
          <Link className={styles.enter} href="#passages">
            Explore the market <span aria-hidden="true">↓</span>
          </Link>
        </div>
        <Image
          className={styles.courtArt}
          src={COURT_ART.src}
          width={COURT_ART.width}
          height={COURT_ART.height}
          /* The first thing on the page and the largest: preloaded so it is
             not what the page is still waiting for. */
          priority
          /* It fills half the hero and is cropped to it, so the browser only
             ever needs about half the viewport's width of pixels. Without
             this it would fetch for the full width and throw half away. */
          sizes="(max-width: 860px) 100vw, 50vw"
          alt={COURT_ART.alt}
        />
      </Bleed>

      <nav className={styles.passages} id="passages" aria-label="Market collections">
        <Card as="article">
          <Link href="/listings?kind=goods" className={styles.passage}>
            <span className={styles.vessel} aria-hidden="true" />
            <span>
              <Eyebrow>The Object Gallery</Eyebrow>
              <h2>
                Shop goods <span aria-hidden="true">↗</span>
              </h2>
              <p>Ceramics and textiles for delivery or collection.</p>
            </span>
          </Link>
        </Card>
        <Card as="article">
          <Link href="/listings?kind=service" className={styles.passage}>
            <span className={styles.tile} aria-hidden="true" />
            <span>
              <Eyebrow>The Studio Court</Eyebrow>
              <h2>
                Explore services <span aria-hidden="true">↗</span>
              </h2>
              <p>Discover local workshops and creative experiences.</p>
            </span>
          </Link>
        </Card>
      </nav>

      <section>
        <div className={styles.sectionHead}>
          <h2 style={{ margin: 0 }}>Popular across Germany</h2>
          <Link href="/listings" className={styles.sectionNote}>
            See everything
          </Link>
        </div>
        <Grid min="15rem">
          {featured.map((l) => (
            <ListingCard key={l.id} listing={l} />
          ))}
        </Grid>
      </section>

      <section className={styles.night} aria-labelledby="studio-court">
        <div>
          <Eyebrow>Services</Eyebrow>
          <h2 id="studio-court">The Studio Court</h2>
          <p>
            Workshops and studio sessions run by the makers themselves. Small groups, materials
            included, booked by the hour or the day.
          </p>
          <Link href="/listings?kind=service" className={styles.nightLink}>
            Explore services <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <div className={styles.workshops}>
          {services.items.map((s) => (
            <Link key={s.id} href={`/listings/${s.slug}`} className={styles.workshop}>
              <Eyebrow>{s.city}</Eyebrow>
              <h3 className={styles.workshopName}>
                {s.title} <span aria-hidden="true">↗</span>
              </h3>
              <p className={styles.workshopMeta}>
                <Price cents={s.price.amount} currency={s.price.currency} /> · {s.seller.name}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className={styles.sectionHead}>
          <h2 style={{ margin: 0 }}>Browse by category</h2>
        </div>
        <ul className={styles.catList}>
          {categories.map((c) => (
            <li key={c.id}>
              <Link href={`/listings?category=${c.slug}`}>{c.name}</Link>
            </li>
          ))}
        </ul>
      </section>
    </Page>
  );
}
