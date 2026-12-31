import Link from "next/link";
import type { Metadata } from "next";
import { Badge, Eyebrow, Page } from "@hena/ui";
import { AccountNav } from "@/components/AccountNav";
import { redirect } from "next/navigation";
import { getSessionAccount } from "@/lib/session";
import { ProfileForm, SessionList } from "./ProfileForms";
import styles from "./account.module.css";

export const metadata: Metadata = {
  title: "Your profile",
  robots: { index: false, follow: false },
};

const roleLabel: Record<string, string> = {
  member: "Member",
  buyer: "Buyer",
  seller: "Seller",
  host: "Host",
  moderator: "Moderator",
  admin: "Admin",
  founder: "Founder",
};

/**
 * Never cached.
 *
 * Without this these render at build time and the same HTML is served to
 * everyone, which for a signed-in page means one member's details shown to
 * another. Reading the session cookie will force this anyway once auth
 * exists, but relying on that would make the safety an accident.
 */
export const dynamic = "force-dynamic";

/**
 * Signed in only.
 *
 * Sent to sign-in with `next` set, so the person lands back here afterwards
 * instead of on a page they did not ask for. The path is a literal, never
 * something read from the request, so nothing attacker-supplied reaches the
 * redirect.
 */
export default async function ProfilePage() {
  const account = await getSessionAccount();
  if (!account) redirect("/account/sign-in?next=/account");


  return (
    <Page id="main">
      <div className={styles.wide}>
        <Eyebrow>Account</Eyebrow>
        <h1 style={{ marginBottom: "var(--space-5)" }}>Your profile</h1>
        <AccountNav current="/account" />

        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <h2>Profile</h2>
            <p>How you appear to other members.</p>
          </div>
          <ProfileForm displayName={account.displayName} city={account.city} />
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <h2>Sign-in and security</h2>
          </div>
          <dl className={styles.rows}>
            <div>
              <dt>Email address</dt>
              <dd>
                {account.email}{" "}
                {account.emailVerified ? (
                  <Badge tone="positive">Confirmed</Badge>
                ) : (
                  <Badge tone="caution">Not confirmed</Badge>
                )}
              </dd>
            </div>
            <div>
              <dt>Password</dt>
              <dd>
                <Link href="/account/reset-password">Change password</Link>
              </dd>
            </div>
            <div>
              <dt>Authenticator app</dt>
              <dd>
                {account.mfaEnabled ? (
                  <Badge tone="positive">On</Badge>
                ) : (
                  <>
                    <Badge>Off</Badge>{" "}
                    <span className={styles.minor}>Recommended</span>
                  </>
                )}
              </dd>
            </div>
            <div>
              <dt>What you can do</dt>
              <dd>{account.roles.map((r) => roleLabel[r]).join(", ")}</dd>
            </div>
            <div>
              <dt>Member since</dt>
              <dd>
                {new Date(account.createdAt).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </dd>
            </div>
          </dl>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <h2>Where you are signed in</h2>
            <p>Signing out everywhere ends every session except this one.</p>
          </div>
          <SessionList sessions={account.sessions} />
        </section>
      </div>
    </Page>
  );
}
