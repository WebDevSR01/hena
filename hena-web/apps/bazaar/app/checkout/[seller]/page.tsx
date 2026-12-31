import type { Metadata } from "next";
import { CheckoutScreen } from "./CheckoutScreen";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ seller: string }>;
}) {
  const { seller } = await params;
  return <CheckoutScreen sellerSlug={seller} />;
}
