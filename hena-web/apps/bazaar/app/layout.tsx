import type { Metadata } from "next";
import { Lato, EB_Garamond } from "next/font/google";
import { CartProvider } from "@/components/CartProvider";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import "./globals.css";

// Stage G: Lato for UI and body, EB Garamond for editorial display.
const lato = Lato({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-lato",
  display: "swap",
});

const garamond = EB_Garamond({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  variable: "--font-garamond",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "HENA Bazaar", template: "%s · HENA Bazaar" },
  description:
    "Goods and services from independent studios. Object Gallery and Studio Court.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${lato.variable} ${garamond.variable}`}>
      <body>
        <a className="hena-skip" href="#main">
          Skip to content
        </a>
        <CartProvider>
          <SiteHeader />
          {children}
          <SiteFooter />
        </CartProvider>
      </body>
    </html>
  );
}
