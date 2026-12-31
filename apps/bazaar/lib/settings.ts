import type { FeeSettings } from "./types";

/**
 * PLACEHOLDER VALUES.
 *
 * The specification lists "Bazaar commission, buyer fee, refund and return
 * windows" as configurable settings with placeholder values, set by the
 * founder in the admin area and copied onto each order at purchase time.
 * Nothing here should be treated as agreed pricing.
 *
 * The source material disagrees with itself, which is why these must come
 * from the API rather than from a constant in a client:
 *   - the role-flow prototype    commission 8%, buyer fee 1.5%
 *   - the legacy seller fixture  fee_bps 250, i.e. 2.5%
 *   - the approved item mock     a €4 fee on a €40 item, i.e. 10%
 *
 * The prototype's pair is used below because it is the only source that names
 * both fees. Replace with GET /settings/fees once that endpoint exists.
 */
export const FEE_SETTINGS: FeeSettings = {
  platformFeeBps: 800,
  buyerFeeBps: 150,
  reservationMinutes: 15,
};
