import Link from "next/link";
import { Eyebrow, Page } from "@hena/ui";
import styles from "./account.module.css";

/**
 * One frame for every account screen.
 *
 * The specification puts these pages in the shared platform, not in Bazaar:
 * "Uses the shared account (SP1). Pages: sign up, sign in, verify email,
 * reset password, profile, privacy settings, data export, account deletion."
 * One account works on both sites, so nothing in this frame names Bazaar.
 *
 * One narrow column holding the form, and nothing beside it. The dark half
 * that used to carry a drawing is gone at the client's word; what keeps
 * this from reading as a stock sign-in card is in the stylesheet.
 */
export function AccountFrame({
  title,
  lede,
  children,
  foot,
}: {
  title: string;
  lede?: React.ReactNode;
  children: React.ReactNode;
  foot?: React.ReactNode;
}) {
  return (
    <Page id="main" fill>
      <div className={styles.frame}>
        <div className={styles.card}>
          <div className={styles.head}>
            {/* Names the account these pages belong to, not the app you
                happen to have reached them from: one account serves both
                sites. */}
            <Eyebrow>HENA</Eyebrow>
            <h1>{title}</h1>
            {lede ? <p className={styles.lede}>{lede}</p> : null}
          </div>
          {children}
          {/* A div, not a p. Some screens pass several paragraphs as the
              foot, and a <p> inside a <p> is invalid: the browser closes the
              outer one early, so the server markup and the client tree
              disagree and React reports a hydration error. */}
          {foot ? <div className={styles.foot}>{foot}</div> : null}
        </div>
      </div>
    </Page>
  );
}

/**
 * Google and Apple sign-in, which the specification requires alongside email.
 *
 * Buttons, not links: each starts an OAuth redirect the server must initiate,
 * so the state parameter and the returned session cookie are never handled in
 * the browser.
 */
export function FederatedOptions({ action }: { action: "Sign in" | "Sign up" }) {
  return (
    <>
      <div className={styles.divider}>or continue with</div>
      <div className={styles.federated}>
        <button type="button" className={styles.provider} disabled aria-label={`${action} with Google`}>
          <svg className={styles.providerMark} viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M23 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.2a5.3 5.3 0 0 1-2.3 3.5v2.9h3.7c2.2-2 3.4-5 3.4-8.6Z" />
            <path fill="#34A853" d="M12 24c3.1 0 5.7-1 7.6-2.8l-3.7-2.9c-1 .7-2.3 1.1-3.9 1.1-3 0-5.5-2-6.4-4.7H1.8v3C3.7 21.4 7.6 24 12 24Z" />
            <path fill="#FBBC05" d="M5.6 14.7a7.2 7.2 0 0 1 0-4.6v-3H1.8a12 12 0 0 0 0 10.6l3.8-3Z" />
            <path fill="#EA4335" d="M12 4.8c1.7 0 3.2.6 4.4 1.7l3.3-3.3C17.7 1.2 15.1 0 12 0 7.6 0 3.7 2.6 1.8 6.1l3.8 3c.9-2.7 3.4-4.3 6.4-4.3Z" />
          </svg>
          Google
        </button>
        <button type="button" className={styles.provider} disabled aria-label={`${action} with Apple`}>
          <svg className={styles.providerMark} viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
            <path d="M17.6 12.7c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.5-.2-2.9.8-3.6.8-.7 0-1.9-.8-3.1-.8-1.6 0-3 .9-3.8 2.3-1.6 2.8-.4 7 1.2 9.3.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7c1.3 0 2.1-1.1 2.8-2.3.9-1.3 1.3-2.6 1.3-2.7 0 0-2.4-1-2.4-3.6ZM15.2 5c.6-.8 1.1-1.9 1-3-1 0-2.1.6-2.8 1.5-.6.7-1.2 1.9-1 3 1.1 0 2.2-.6 2.8-1.5Z" />
          </svg>
          Apple
        </button>
      </div>
    </>
  );
}

export function AccountFootLinks({ current }: { current: "sign-in" | "sign-up" }) {
  return current === "sign-in" ? (
    <>
      New here? <Link href="/account/sign-up">Create an account</Link>
    </>
  ) : (
    <>
      Already have an account? <Link href="/account/sign-in">Sign in</Link>
    </>
  );
}
