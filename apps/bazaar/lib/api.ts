/**
 * The only place the app talks to data.
 *
 * Today it filters fixtures in memory. When the platform API exists, each
 * function becomes a fetch against the agreed endpoint and nothing else in the
 * app changes. Keep the signatures honest: if filtering, sorting or paging
 * cannot be done by the server, that belongs in the contract as a question,
 * not as a workaround in a screen.
 */
import { categories, cities, listings } from "./fixtures";
import type {
  Account,
  Category,
  Listing,
  ListingQuery,
  ListingSummary,
  Paged,
  SortKey,
} from "./types";

const DEFAULT_PER_PAGE = 12;

/** Listings never appear in lists or search unless they are active. BZ1. */
const visible = (l: Listing) => l.state === "active" || l.state === "sold_out";

function matches(l: Listing, q: ListingQuery): boolean {
  if (q.q) {
    const needle = q.q.toLowerCase();
    const haystack = `${l.title} ${l.description} ${l.city} ${l.seller.name}`.toLowerCase();
    if (!haystack.includes(needle)) return false;
  }
  if (q.category && l.category.slug !== q.category) return false;
  if (q.kind && l.kind !== q.kind) return false;
  if (q.city && l.city !== q.city) return false;
  if (q.condition && l.condition !== q.condition) return false;
  if (q.delivery && l.delivery !== q.delivery && l.delivery !== "both") return false;
  if (q.openToTrades && !l.openToTrades) return false;
  if (q.minPrice != null && l.price.amount < q.minPrice) return false;
  if (q.maxPrice != null && l.price.amount > q.maxPrice) return false;
  return true;
}

function sorted(items: Listing[], sort: SortKey): Listing[] {
  const copy = [...items];
  switch (sort) {
    case "price_asc":
      return copy.sort((a, b) => a.price.amount - b.price.amount);
    case "price_desc":
      return copy.sort((a, b) => b.price.amount - a.price.amount);
    case "newest":
      return copy.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    default:
      // Relevance is a server concern. Until the API ranks, newest stands in
      // and in-stock items lead, which is the behaviour buyers expect.
      return copy.sort((a, b) => {
        const stock = Number(b.state === "active") - Number(a.state === "active");
        return stock !== 0 ? stock : b.createdAt.localeCompare(a.createdAt);
      });
  }
}

export async function getListings(query: ListingQuery = {}): Promise<Paged<ListingSummary>> {
  const page = Math.max(1, query.page ?? 1);
  const perPage = query.perPage ?? DEFAULT_PER_PAGE;

  const all = sorted(listings.filter(visible).filter((l) => matches(l, query)), query.sort ?? "relevance");
  const start = (page - 1) * perPage;

  return { items: all.slice(start, start + perPage), total: all.length, page, perPage };
}

export async function getListing(slug: string): Promise<Listing | null> {
  return listings.find((l) => l.slug === slug && visible(l)) ?? null;
}

/**
 * Rules and similarity only, per BZ7: same category first, then same city,
 * then a comparable price band. No training, no behavioural data.
 */
export async function getSimilar(listing: Listing, limit = 3): Promise<ListingSummary[]> {
  const band = listing.price.amount * 0.6;
  return listings
    .filter(visible)
    .filter((l) => l.id !== listing.id)
    .map((l) => {
      let score = 0;
      if (l.category.slug === listing.category.slug) score += 3;
      if (l.kind === listing.kind) score += 2;
      if (l.city === listing.city) score += 1;
      if (Math.abs(l.price.amount - listing.price.amount) <= band) score += 1;
      if (l.seller.id === listing.seller.id) score += 1;
      return { l, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.l);
}

export async function getFeatured(limit = 3): Promise<ListingSummary[]> {
  return listings.filter((l) => l.state === "active").slice(0, limit);
}

export async function getCategories(): Promise<Category[]> {
  return categories;
}

export async function getCities(): Promise<string[]> {
  return cities;
}

/**
 * Resolve cart lines to listings.
 *
 * Mock-only. In the real system the cart is server-side — the specification
 * lists a `cart` table — so this becomes `GET /cart`, returning lines already
 * hydrated with current price, stock and state. Nothing in the UI should
 * assume the browser holds the cart; it holds it here only because there is
 * no service yet to hold it.
 */
export async function getListingsByIds(ids: string[]): Promise<Map<string, ListingSummary>> {
  const wanted = new Set(ids);
  return new Map(listings.filter((l) => wanted.has(l.id)).map((l) => [l.id, l]));
}

/**
 * The signed-in member's account.
 *
 * Mock-only, standing in for GET /account. There is no session yet, so this
 * returns one fictional account so the screens can be built and reviewed.
 * Every one of these pages must be behind a session check before launch.
 */
export async function getAccount(): Promise<Account> {
  return {
    id: "acct-fixture-0001",
    email: "member-sample01@bazaar.invalid",
    emailVerified: true,
    displayName: "Sample Member",
    city: "Berlin",
    roles: ["member", "buyer"],
    mfaEnabled: false,
    createdAt: "2026-09-14T10:24:00.000Z",
    consents: [
      { kind: "terms", granted: true, version: "2026-09-01", recordedAt: "2026-09-14T10:24:00.000Z" },
      { kind: "privacy", granted: true, version: "2026-09-01", recordedAt: "2026-09-14T10:24:00.000Z" },
      { kind: "marketing", granted: false, version: "2026-09-01", recordedAt: "2026-11-02T08:11:00.000Z" },
    ],
    requests: [
      {
        id: "req-0007",
        kind: "export",
        status: "completed",
        requestedAt: "2026-11-30T09:02:00.000Z",
        readyAt: "2026-12-01T09:02:00.000Z",
      },
    ],
    sessions: [
      { id: "s1", device: "Chrome on Windows", place: "Berlin", lastActiveAt: "2026-12-30T08:40:00.000Z", current: true },
      { id: "s2", device: "Safari on iPhone", place: "Berlin", lastActiveAt: "2026-12-27T19:12:00.000Z", current: false },
    ],
    openOrderCount: 0,
  };
}
