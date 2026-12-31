export interface PriceProps {
  /** Minor units, as the API returns them. Never a float. */
  cents: number;
  /** ISO 4217, e.g. "EUR". */
  currency?: string;
  /** Regional number formatting. Not the UI language. */
  locale?: string;
  /** Renders "Free" instead of a zero amount. */
  freeLabel?: string;
}

/**
 * Money is stored and transported in minor units with a currency code, so it
 * is formatted in exactly one place. Components never divide by 100 themselves.
 *
 * Formatting is German (32,00 EUR), matching the client's own prototype and the
 * market, while the interface language is English. Language and regional format
 * are deliberately separate.
 */
export function Price({
  cents,
  currency = "EUR",
  locale = "de-DE",
  freeLabel,
}: PriceProps) {
  if (cents === 0 && freeLabel) return <span>{freeLabel}</span>;

  const formatted = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
  }).format(cents / 100);

  return <span>{formatted}</span>;
}
