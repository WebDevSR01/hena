import Image from "next/image";
import Link from "next/link";
import { getSessionAccount } from "@/lib/session";
import { AccountMenu } from "./AccountMenu";
import { NavLink } from "./NavLink";
import { CartLink } from "./CartLink";
import styles from "./SiteChrome.module.css";

export async function SiteHeader() {
  const account = await getSessionAccount();

  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        {/*
          The approved masthead is the HENA logo and the word Bazaar, nothing
          else: `public/gateway/index.html` carries no navigation at all. The
          HENA site has the ribbon (Explore, Events, Communities, Bazaar,
          Membership, Newsletter, About) and that belongs to the other app.
          What is left here is what a market needs and the gateway cannot do
          from the page itself.
        */}
        <Link href="/" className={styles.wordmark} aria-label="HENA Bazaar, home">
          <Image
            className={styles.mark}
            src="/brand/HENA-L03-horizontal-blue.svg"
            width={128}
            height={28}
            priority
            alt=""
          />
          <small>Bazaar</small>
        </Link>
        <nav className={styles.nav} aria-label="Main">
          {/* The Object Gallery and the Studio Court are the two passages on
              the home page and the two halves of this one filtered view.
              Repeating them here said the same thing three times. */}
          {/* Signed out, this is the way in. Signed in, the same corner
              becomes who you are and the way out, so the masthead never
              offers to sign in someone who already is. */}
          {account ? (
            <AccountMenu name={account.displayName} />
          ) : (
            <Link href="/account/sign-in" className={styles.signIn}>
              Sign in
            </Link>
          )}
          <NavLink href="/listings">Browse collections</NavLink>
          {/* Appears only once the cart holds something; see CartLink. */}
          <CartLink className={styles.cartLink} />
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        {/*
          The imprint has to be reachable from every page: German law requires
          a commercial site to publish provider details and to keep them one
          or two clicks away from anywhere. The footer is the usual place, and
          the terms and privacy notice sit beside it.
        */}
        <nav className={styles.footerLinks} aria-label="Legal">
          <Link href="/imprint">Imprint</Link>
          <Link href="/privacy">Privacy notice</Link>
          <Link href="/terms">Terms of service</Link>
        </nav>
        <p className={styles.footerNote}>
          HENA Bazaar · private preview · fictional listings and simulated payments
        </p>
      </div>
    </footer>
  );
}
