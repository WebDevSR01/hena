import Link from "next/link";
import type { Metadata } from "next";
import { Badge, Button, buttonClass } from "@hena/ui";
import { getSessionAccount } from "@/lib/session";
import { AccountFrame } from "../AccountChrome";
import styles from "../account.module.css";

export const metadata: Metadata = {
  title: "Verify your email",
  robots: { index: false, follow: false },
};

/**
 * Two jobs, one route.
 *
 * Straight after sign up this says "we sent you a link". Arriving from the
 * link itself (?token=…) it reports the result. The specification: "Account
 * is created as unverified and a verification email is sent."
 */
export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  /* Only the token comes from the URL - it has to, it arrives in the emailed
     link. The address is read from the session, never from a query string. */
  const { token } = await searchParams;
  const account = await getSessionAccount();
  const email = account?.email;

  if (token) {
    return (
      <AccountFrame
        title="Email confirmed"
        lede="Thank you. Your account is ready."
      >
        <p className={styles.notice}>
          <Badge tone="caution">Preview</Badge> The identity service is not connected yet, so
          nothing was actually confirmed. This is the screen the link will land on.
        </p>
        <Link href="/account/sign-in" className={buttonClass({ block: true })}>
          Continue to sign in
        </Link>
      </AccountFrame>
    );
  }

  return (
    <AccountFrame
      title="Confirm your email"
      lede={
        email ? (
          <>
            We sent a link to <strong>{email}</strong>.
          </>
        ) : (
          "We sent you a link. Open it to finish setting up your account."
        )
      }
      foot={
        <>
          <p>
            Wrong address? <Link href="/account/sign-up">Start again</Link>
          </p>
          <p className={styles.minor}>
            You can browse without confirming, but you will need a confirmed address to buy, sell
            or message anyone.
          </p>
        </>
      }
    >
      <div className={styles.sent}>
        <svg className={styles.sentMark} viewBox="0 0 48 48" aria-hidden="true">
          <rect x="6" y="12" width="36" height="26" fill="none" stroke="var(--hena-teal-600)" strokeWidth="2.5" />
          <path d="M6 14l18 13L42 14" fill="none" stroke="var(--hena-teal-600)" strokeWidth="2.5" />
        </svg>
        <p className={styles.minor}>
          Nothing arrived? Check the spam folder first.
        </p>
        <form>
          <Button type="submit" tone="quiet" disabled>
            Send the link again
          </Button>
        </form>
      </div>
    </AccountFrame>
  );
}
