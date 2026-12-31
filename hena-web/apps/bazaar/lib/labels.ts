import type { Condition, DeliveryMode, ListingKind, SortKey } from "./types";

/**
 * The words the interface uses for each stored value, in one place.
 *
 * They were duplicated before, and they drifted: the filter offered
 * "Excellent" while the cards showed "Very good" for the same `excellent`,
 * so a buyer filtered on one word and got results labelled another. A label
 * belongs to the value, not to the component that happens to show it.
 */
export const CONDITION_LABELS: Record<Condition, string> = {
  new: "New",
  excellent: "Very good",
  good: "Good",
  fair: "Fair",
};

/** How the buyer receives it, written from the buyer's side. */
export const FULFILMENT_LABELS: Record<DeliveryMode, string> = {
  delivery: "Tracked shipping",
  collection: "Local collection",
  both: "Ship or collect",
};

export const KIND_LABELS: Record<ListingKind, string> = {
  goods: "Goods",
  service: "Services",
};

export const SORT_LABELS: Record<SortKey, string> = {
  relevance: "Relevance",
  newest: "Newest",
  price_asc: "Price, low to high",
  price_desc: "Price, high to low",
};
