import Link from "next/link";
import { Button } from "@hena/ui";
import type { Category, ListingQuery } from "@/lib/types";
import { CONDITION_LABELS, FULFILMENT_LABELS, KIND_LABELS, SORT_LABELS } from "@/lib/labels";
import styles from "./Filters.module.css";

/**
 * A plain GET form posting to /listings.
 *
 * Deliberately not a client component: filters belong in the URL so a view can
 * be shared and returned to (BZ1 asks for stable URLs), and a GET form keeps
 * that working with the keyboard, with a screen reader and without JavaScript.
 *
 * Laid out as a ruled list rather than a stack of boxes. The legacy design has
 * no filter panel to follow, so this borrows the pattern the listing page
 * already uses for its facts: hairline rules between groups, one weight of
 * label, nothing boxed. Seven identical dropdowns in a column read as a wall;
 * the rules give it rhythm and let the eye find a group.
 */
export function Filters({
  query,
  categories,
  cities,
}: {
  query: ListingQuery;
  categories: Category[];
  cities: string[];
}) {
  const euros = (cents?: number) => (cents != null ? String(Math.round(cents / 100)) : "");

  /* Sort is ordering, not filtering, so it is not counted here. */
  const activeCount = [
    query.q,
    query.kind,
    query.category,
    query.city,
    query.condition,
    query.delivery,
    query.minPrice,
    query.maxPrice,
    query.openToTrades || undefined,
  ].filter((v) => v !== undefined && v !== null && v !== "").length;

  const select = (
    id: string,
    name: string,
    label: string,
    value: string,
    options: [string, string][],
  ) => (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>
        {label}
      </label>
      <div className={styles.selectWrap}>
        <select id={id} className={styles.control} name={name} defaultValue={value}>
          {options.map(([v, text]) => (
            <option key={v} value={v}>
              {text}
            </option>
          ))}
        </select>
      </div>
    </div>
  );

  return (
    <form className={styles.panel} action="/listings" method="get" role="search">
      <div className={styles.head}>
        <h2 className={styles.title}>Filters</h2>
        {/* A clear control with nothing to clear is a dead control. */}
        {activeCount > 0 ? (
          <Link href="/listings" className={styles.clear}>
            Clear {activeCount}
          </Link>
        ) : null}
      </div>

      <div className={styles.group}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="f-q">
            Search
          </label>
          <input
            id="f-q"
            className={styles.control}
            type="search"
            name="q"
            defaultValue={query.q ?? ""}
            placeholder="Title, studio or city"
          />
        </div>
      </div>

      <div className={styles.group}>
        {select("f-kind", "kind", "Type", query.kind ?? "", [
          ["", "Everything"],
          ["goods", KIND_LABELS.goods],
          ["service", KIND_LABELS.service],
        ])}
        {select("f-category", "category", "Category", query.category ?? "", [
          ["", "All categories"],
          ...categories.map((c) => [c.slug, c.name] as [string, string]),
        ])}
      </div>

      <div className={styles.group}>
        {select("f-city", "city", "City", query.city ?? "", [
          ["", "Anywhere"],
          ...cities.map((c) => [c, c] as [string, string]),
        ])}
        {select("f-delivery", "delivery", "Delivery", query.delivery ?? "", [
          ["", "Delivery or collection"],
          ["delivery", FULFILMENT_LABELS.delivery],
          ["collection", FULFILMENT_LABELS.collection],
        ])}
      </div>

      <div className={styles.group}>
        {select("f-condition", "condition", "Condition", query.condition ?? "", [
          ["", "Any condition"],
          ["new", CONDITION_LABELS.new],
          ["excellent", CONDITION_LABELS.excellent],
          ["good", CONDITION_LABELS.good],
          ["fair", CONDITION_LABELS.fair],
        ])}

        <fieldset className={styles.fieldset}>
          <legend className={styles.label}>Price, euro</legend>
          <div className={styles.range}>
            <input
              className={styles.control}
              type="number"
              name="min"
              min="0"
              step="1"
              inputMode="numeric"
              aria-label="Lowest price in euro"
              placeholder="From"
              defaultValue={euros(query.minPrice)}
            />
            <span className={styles.rangeTo} aria-hidden="true">
              –
            </span>
            <input
              className={styles.control}
              type="number"
              name="max"
              min="0"
              step="1"
              inputMode="numeric"
              aria-label="Highest price in euro"
              placeholder="To"
              defaultValue={euros(query.maxPrice)}
            />
          </div>
        </fieldset>

        <label className={styles.check}>
          <input
            className={styles.checkBox}
            type="checkbox"
            name="trades"
            value="1"
            defaultChecked={!!query.openToTrades}
          />
          <span>Open to trades only</span>
        </label>
      </div>

      <div className={styles.group}>
        {select(
          "f-sort",
          "sort",
          "Sort by",
          query.sort ?? "relevance",
          Object.entries(SORT_LABELS) as [string, string][],
        )}
      </div>

      <div className={styles.actions}>
        <Button type="submit" block>
          Apply filters
        </Button>
      </div>
    </form>
  );
}
