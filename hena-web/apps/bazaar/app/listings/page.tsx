import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { Card, Eyebrow, Grid, Page } from "@hena/ui";
import { Filters } from "@/components/Filters";
import { ListingCard } from "@/components/ListingCard";
import { getCategories, getCities, getListings } from "@/lib/api";
import { parseListingQuery } from "@/lib/search-params";
import styles from "./listings.module.css";

export const metadata: Metadata = { title: "Listings" };

type Search = Record<string, string | string[] | undefined>;

/**
 * The URL a given search should have: empty values and the default sort
 * dropped, keys in a fixed order.
 *
 * A GET form submits every named control it holds, so filtering on one word
 * produced `?q=lamp&kind=&category=&city=&delivery=&condition=&min=&max=`.
 * BZ1 asks for stable URLs that can be shared and returned to, and that is
 * not one: the same search could be written several ways, and the noise is
 * copied into every link someone sends.
 *
 * Cleaned on the server rather than by a script on submit, so it holds for
 * people without JavaScript and for URLs typed or pasted by hand.
 */
const PARAM_ORDER = [
  "q", "kind", "category", "city", "condition", "delivery", "min", "max", "trades", "sort", "page",
];

function canonicalQuery(current: Search): string {
  const next = new URLSearchParams();
  for (const key of PARAM_ORDER) {
    const raw = current[key];
    if (typeof raw !== "string") continue;
    /* Trimmed, because the search already matches on the trimmed term: left
       as typed, "lamp" and "lamp " would be two URLs for one search. */
    const v = key === "q" ? raw.trim() : raw;
    if (v === "") continue;
    if (key === "sort" && v === "relevance") continue; // the default needs no spelling out
    if (key === "page" && v === "1") continue;
    next.set(key, v);
  }
  return next.toString();
}

function pageHref(current: Search, page: number) {
  const next = new URLSearchParams();
  for (const [k, v] of Object.entries(current)) {
    if (typeof v === "string" && v !== "" && k !== "page") next.set(k, v);
  }
  if (page > 1) next.set("page", String(page));
  const qs = next.toString();
  return qs ? `/listings?${qs}` : "/listings";
}

export default async function ListingsPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const params = await searchParams;

  /* Send the browser to the tidy form of this search before rendering it.
     Compared against what was actually asked for, so it cannot loop. */
  const canonical = canonicalQuery(params);
  const asGiven = new URLSearchParams(
    Object.entries(params).flatMap(([k, v]) => (typeof v === "string" ? [[k, v] as [string, string]] : [])),
  ).toString();
  if (canonical !== asGiven) {
    redirect(canonical ? `/listings?${canonical}` : "/listings");
  }

  const query = parseListingQuery(params);

  const [result, categories, cities] = await Promise.all([
    getListings(query),
    getCategories(),
    getCities(),
  ]);

  const lastPage = Math.max(1, Math.ceil(result.total / result.perPage));
  const heading =
    query.kind === "goods"
      ? "Object Gallery"
      : query.kind === "service"
        ? "Studio Court"
        : "All listings";

  return (
    <Page id="main">
      <div className={styles.head}>
        <Eyebrow>Bazaar</Eyebrow>
        <h1 style={{ marginBottom: "var(--space-2)" }}>{heading}</h1>
        {/* Announced when the count changes after filtering. */}
        <p className={styles.count} role="status">
          {result.total === 0
            ? "No listings match"
            : `${result.total} listing${result.total === 1 ? "" : "s"}`}
          {query.q ? ` for “${query.q}”` : ""}
        </p>
      </div>

      <div className={styles.layout}>
        <aside aria-label="Filter listings">
          <Filters query={query} categories={categories} cities={cities} />
        </aside>

        <div>
          {result.items.length === 0 ? (
            <Card tone="quiet" className={styles.empty}>
              <h2>Nothing matches those filters</h2>
              <p style={{ marginInline: "auto" }}>
                Try a wider price range, or clear the filters and start again.
              </p>
              <Link href="/listings">Clear all filters</Link>
            </Card>
          ) : (
            <Grid min="15rem" className={styles.productGrid}>
              {result.items.map((l) => (
                <ListingCard key={l.id} listing={l} />
              ))}
            </Grid>
          )}

          {lastPage > 1 ? (
            <nav className={styles.pager} aria-label="Pagination">
              {result.page > 1 ? (
                <Link href={pageHref(params, result.page - 1)} rel="prev">
                  ← Previous
                </Link>
              ) : null}
              <span className={styles.pagerNow}>
                Page {result.page} of {lastPage}
              </span>
              {result.page < lastPage ? (
                <Link href={pageHref(params, result.page + 1)} rel="next">
                  Next →
                </Link>
              ) : null}
            </nav>
          ) : null}
        </div>
      </div>
    </Page>
  );
}
