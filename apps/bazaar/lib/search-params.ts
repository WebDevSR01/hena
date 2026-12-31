import type { Condition, DeliveryMode, ListingKind, ListingQuery, SortKey } from "./types";

const SORTS: SortKey[] = ["relevance", "newest", "price_asc", "price_desc"];
const CONDITIONS: Condition[] = ["new", "excellent", "good", "fair"];
const KINDS: ListingKind[] = ["goods", "service"];
const DELIVERY: DeliveryMode[] = ["delivery", "collection", "both"];

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const pick = <T extends string>(v: string | undefined, allowed: T[]): T | undefined =>
  v && (allowed as string[]).includes(v) ? (v as T) : undefined;

/**
 * Filters live in the URL so a filtered view can be shared, bookmarked and
 * returned to from a listing. BZ1 asks for stable URLs; this is where that is
 * enforced. Anything unrecognised is dropped rather than passed on.
 */
export function parseListingQuery(
  params: Record<string, string | string[] | undefined>,
): ListingQuery {
  const num = (v: string | undefined) => {
    const n = Number(v);
    return v != null && v !== "" && Number.isFinite(n) ? Math.trunc(n) : undefined;
  };

  return {
    q: one(params.q)?.trim() || undefined,
    category: one(params.category) || undefined,
    kind: pick(one(params.kind), KINDS),
    city: one(params.city) || undefined,
    condition: pick(one(params.condition), CONDITIONS),
    delivery: pick(one(params.delivery), DELIVERY),
    openToTrades: one(params.trades) === "1" || undefined,
    minPrice: num(one(params.min)) != null ? num(one(params.min))! * 100 : undefined,
    maxPrice: num(one(params.max)) != null ? num(one(params.max))! * 100 : undefined,
    sort: pick(one(params.sort), SORTS) ?? "relevance",
    page: num(one(params.page)) ?? 1,
  };
}

/** Builds the href for a filter change, keeping everything else and resetting the page. */
export function withParam(
  current: URLSearchParams,
  key: string,
  value: string | null,
): string {
  const next = new URLSearchParams(current);
  if (value == null || value === "") next.delete(key);
  else next.set(key, value);
  next.delete("page");
  const qs = next.toString();
  return qs ? `/listings?${qs}` : "/listings";
}
