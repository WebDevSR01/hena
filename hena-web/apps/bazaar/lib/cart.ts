import { FEE_SETTINGS } from "./settings";
import type {
  Cart,
  CartGroup,
  CartLine,
  CheckoutQuote,
  FeeSettings,
  FulfilmentChoice,
  ListingSummary,
  Money,
  SellerSummary,
} from "./types";

const EUR = "EUR";
const money = (amount: number, currency = EUR): Money => ({ amount, currency });

/**
 * Basis points of a minor-unit amount.
 *
 * Truncating, not rounding, because the legacy SQL truncates:
 *   (l.cents::bigint * seller_config.fee_bps / 10000)::int
 * PostgreSQL integer division discards the remainder. If the API rounds while
 * a client truncates, a €0.01 disagreement appears on roughly half of all
 * orders, and it will be found in reconciliation rather than in testing. The
 * rule belongs in the contract either way; this matches what exists today.
 */
export function applyBps(amount: number, bps: number): number {
  return Math.trunc((amount * bps) / 10000);
}

/** What a stored cart holds: just the listing and how many. */
export interface StoredLine {
  listingId: string;
  quantity: number;
}

function lineOf(listing: ListingSummary, quantity: number): CartLine {
  return {
    listingId: listing.id,
    slug: listing.slug,
    title: listing.title,
    art: listing.images[0].art,
    unitPrice: listing.price,
    quantity,
    stock: listing.stock ?? 1,
    delivery: listing.delivery,
    deliveryCost: listing.deliveryCost ?? null,
  };
}

/** Delivery modes that work for every line in a group. */
function sharedDeliveryOptions(lines: CartLine[]): FulfilmentChoice[] {
  const options: FulfilmentChoice[] = [];
  if (lines.every((l) => l.delivery === "delivery" || l.delivery === "both")) {
    options.push("delivery");
  }
  if (lines.every((l) => l.delivery === "collection" || l.delivery === "both")) {
    options.push("collection");
  }
  return options;
}

/**
 * Group the stored lines by seller, because the cart is per seller and each
 * group is a separate checkout and a separate Stripe transfer.
 */
export function buildCart(
  stored: StoredLine[],
  listings: Map<string, ListingSummary>,
): Cart {
  const bySeller = new Map<string, { seller: SellerSummary; lines: CartLine[] }>();

  for (const entry of stored) {
    const listing = listings.get(entry.listingId);
    // A listing can be withdrawn while it sits in someone's cart.
    if (!listing || listing.state !== "active") continue;

    const quantity = Math.max(1, Math.min(entry.quantity, listing.stock ?? 1));
    const group = bySeller.get(listing.seller.id) ?? {
      seller: listing.seller,
      lines: [],
    };
    group.lines.push(lineOf(listing, quantity));
    bySeller.set(listing.seller.id, group);
  }

  const groups: CartGroup[] = [...bySeller.values()].map(({ seller, lines }) => ({
    seller,
    lines,
    subtotal: money(lines.reduce((sum, l) => sum + l.unitPrice.amount * l.quantity, 0)),
    deliveryOptions: sharedDeliveryOptions(lines),
  }));

  return {
    groups,
    itemCount: groups.reduce(
      (n, g) => n + g.lines.reduce((m, l) => m + l.quantity, 0),
      0,
    ),
    subtotal: money(groups.reduce((sum, g) => sum + g.subtotal.amount, 0)),
  };
}

/**
 * Delivery for a group is charged once, at the highest cost among its lines.
 *
 * This is an assumption. Combined shipping is the usual expectation when
 * several items come from one seller, but the legacy code only ever had a
 * flat 590 for a single item, and the specification says no more than
 * "delivery option and cost". Confirm before launch: summing instead would
 * change what buyers pay on every multi-item order.
 */
export function groupDeliveryCost(lines: CartLine[], fulfilment: FulfilmentChoice): Money {
  if (fulfilment === "collection") return money(0);
  return money(Math.max(0, ...lines.map((l) => l.deliveryCost?.amount ?? 0)));
}

/** Everything the checkout screen must show before the buyer pays. */
export function quote(
  group: CartGroup,
  fulfilment: FulfilmentChoice,
  fees: FeeSettings = FEE_SETTINGS,
): CheckoutQuote {
  const subtotal = group.subtotal.amount;
  const delivery = groupDeliveryCost(group.lines, fulfilment).amount;

  // The buyer fee is charged on goods, not on delivery: a buyer should not
  // pay a platform fee on postage. Worth confirming, it is not written down.
  const buyerFee = applyBps(subtotal, fees.buyerFeeBps);
  const platformFee = applyBps(subtotal, fees.platformFeeBps);

  return {
    sellerId: group.seller.id,
    lines: group.lines,
    fulfilment,
    subtotal: money(subtotal),
    deliveryCost: money(delivery),
    buyerFee: money(buyerFee),
    total: money(subtotal + delivery + buyerFee),
    platformFee: money(platformFee),
    sellerNet: money(subtotal + delivery - platformFee),
    fees,
  };
}
