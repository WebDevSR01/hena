import type { Metadata } from "next";
import { CartScreen } from "./CartScreen";

export const metadata: Metadata = { title: "Cart" };

export default function CartPage() {
  return <CartScreen />;
}
