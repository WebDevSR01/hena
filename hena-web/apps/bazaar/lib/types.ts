/**
 * Domain types in the shape the API is expected to return.
 *
 * These are the contract in draft form. Screens are built against them and a
 * fixture source; when the real service exists, only `lib/api.ts` changes.
 * Anything a screen needs that is not here is a gap in the contract, and that
 * is the point of building this way.
 */

/** Money is always minor units plus a currency code. Never a float. */
export interface Money {
  amount: number;
  currency: string;
}

export type ListingKind = "goods" | "service";
export type Condition = "new" | "excellent" | "good" | "fair";
export type DeliveryMode = "delivery" | "collection" | "both";
export type ListingState = "draft" | "active" | "paused" | "sold_out" | "removed";

export type ArtKey =
  | "cup"
  | "runner"
  | "vase"
  | "print"
  | "lamp"
  | "bowl"
  | "book"
  | "loom";

export interface ListingImage {
  id: string;
  /** Absent while no production photography is licensed; `art` stands in. */
  url?: string;
  art: ArtKey;
  alt: string;
}

export interface SellerSummary {
  id: string;
  slug: string;
  name: string;
  city: string;
  /** 0–5, or null when the seller has no completed transactions yet. */
  rating: number | null;
  ratingCount: number;
  verified: boolean;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  kind: ListingKind;
}

export interface ListingSummary {
  id: string;
  slug: string;
  title: string;
  kind: ListingKind;
  price: Money;
  city: string;
  condition: Condition | null;
  delivery: DeliveryMode;
  openToTrades: boolean;
  state: ListingState;
  images: ListingImage[];
  seller: SellerSummary;
  category: Category;
  /**
   * On the summary, not only the detail, because a cart line must cap its
   * quantity control at the available stock and quote delivery without
   * fetching each listing again. Null for services, which are not stocked.
   */
  stock: number | null;
  deliveryCost: Money | null;
}

export interface ServiceDetail {
  durationMinutes: number;
  location: "online" | "in_person";
  capacity: number;
}

export interface Listing extends ListingSummary {
  description: string;
  service: ServiceDetail | null;
  attributes: { label: string; value: string }[];
  createdAt: string;
}

/** Every list endpoint returns this envelope. */
export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  perPage: number;
}

export type SortKey = "relevance" | "newest" | "price_asc" | "price_desc";

export interface ListingQuery {
  q?: string;
  category?: string;
  kind?: ListingKind;
  city?: string;
  condition?: Condition;
  delivery?: DeliveryMode;
  openToTrades?: boolean;
  minPrice?: number;
  maxPrice?: number;
  sort?: SortKey;
  page?: number;
  perPage?: number;
}

/* ------------------------------------------------------------------ *
 * Cart and checkout
 *
 * The specification is explicit that the cart is *per seller*: "Cart per
 * seller; quantity limited by stock; stock is reserved when checkout starts
 * and released if payment is not completed within a set time." One Stripe
 * transfer per seller falls out of that, so a buyer holding items from three
 * studios completes three checkouts.
 *
 * Note this is a change from the legacy model, where an order referenced a
 * single listing and carried no lines at all.
 * ------------------------------------------------------------------ */

export interface CartLine {
  /** Stable per listing, so quantity changes address the same line. */
  listingId: string;
  slug: string;
  title: string;
  art: ArtKey;
  unitPrice: Money;
  quantity: number;
  /** Carried so the quantity control can cap itself without another call. */
  stock: number;
  delivery: DeliveryMode;
  deliveryCost: Money | null;
}

/** One seller's share of the cart. Each group checks out on its own. */
export interface CartGroup {
  seller: SellerSummary;
  lines: CartLine[];
  subtotal: Money;
  /** The delivery modes every line in the group allows. */
  deliveryOptions: ("delivery" | "collection")[];
}

export interface Cart {
  groups: CartGroup[];
  itemCount: number;
  subtotal: Money;
}

export type FulfilmentChoice = "delivery" | "collection";

/**
 * Fees are configurable by the founder and copied onto the order at purchase
 * time. Basis points, because a percentage of minor units must not be a float.
 */
export interface FeeSettings {
  /** Seller-side commission, deducted from the seller's payout. */
  platformFeeBps: number;
  /** Buyer-side fee, added to what the buyer pays. */
  buyerFeeBps: number;
  /** How long reserved stock is held once checkout starts. */
  reservationMinutes: number;
}

/**
 * Everything the checkout screen must show before the buyer pays:
 * "delivery address or collection, delivery option and cost, platform and
 * buyer fees, total shown before paying".
 */
export interface CheckoutQuote {
  sellerId: string;
  lines: CartLine[];
  fulfilment: FulfilmentChoice;
  subtotal: Money;
  deliveryCost: Money;
  buyerFee: Money;
  /** What the buyer is charged. */
  total: Money;
  /** Deducted from the seller's share; shown for transparency. */
  platformFee: Money;
  sellerNet: Money;
  /** The settings this quote was calculated with, snapshotted. */
  fees: FeeSettings;
}

export type OrderState =
  | "pending"
  | "paid"
  | "expired"
  | "late_payment"
  | "refund_requested"
  | "refunded";

export interface DeliveryAddress {
  name: string;
  line1: string;
  line2?: string;
  postcode: string;
  city: string;
  country: string;
}

/* ------------------------------------------------------------------ *
 * Account
 *
 * The specification's identity model is: user, credential, session,
 * role_assignment, mfa_factor, consent_record, audit_log. Note that consent
 * is a *record*, not a boolean on the user: each change is stored with when
 * it happened and what was agreed to, which is what makes it evidence.
 * ------------------------------------------------------------------ */

export type Role =
  | "member"
  | "buyer"
  | "seller"
  | "host"
  | "moderator"
  | "admin"
  | "founder";

export type ConsentKind = "terms" | "privacy" | "marketing";

export interface ConsentRecord {
  kind: ConsentKind;
  granted: boolean;
  /** The version agreed to, so a change of terms can be re-sought. */
  version: string;
  recordedAt: string;
}

export type PrivacyRequestKind = "export" | "deletion";
export type PrivacyRequestStatus =
  | "received"
  | "in_progress"
  | "ready"
  | "completed"
  | "rejected";

export interface PrivacyRequest {
  id: string;
  kind: PrivacyRequestKind;
  status: PrivacyRequestStatus;
  requestedAt: string;
  /** Present once an export is downloadable; the link expires. */
  readyAt?: string;
  /** Present when rejected, so the member is told why. */
  reason?: string;
}

export interface SessionInfo {
  id: string;
  /** Coarse only: "Chrome on Windows". Never a full user-agent string. */
  device: string;
  /** City-level at most, and only where it is known. */
  place: string | null;
  lastActiveAt: string;
  current: boolean;
}

export interface Account {
  id: string;
  email: string;
  emailVerified: boolean;
  displayName: string;
  city: string | null;
  roles: Role[];
  mfaEnabled: boolean;
  createdAt: string;
  consents: ConsentRecord[];
  requests: PrivacyRequest[];
  sessions: SessionInfo[];
  /** Blocks deletion until they are settled. */
  openOrderCount: number;
}
