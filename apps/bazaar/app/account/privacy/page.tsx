import type { Metadata } from "next";
import { Eyebrow, Page } from "@hena/ui";
import { AccountNav } from "@/components/AccountNav";
import { redirect } from "next/navigation";
import { getSessionAccount } from "@/lib/session";
import { ConsentForm, DeletionSection, ExportSection } from "./PrivacyForms";
import styles from "../account.module.css";

export const metadata: Metadata = {
  title: "Privacy and data",
  robots: { index: false, follow: false },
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
export default async function PrivacyPage() {
  const account = await getSessionAccount();
  if (!account) redirect("/account/sign-in?next=/account/privacy");

  const marketing =
    account.consents.find((c) => c.kind === "marketing")?.granted ?? false;
  const agreed = account.consents.filter((c) => c.kind !== "marketing" && c.granted);

  return (
    <Page id="main">
      <div className={styles.wide}>
        <Eyebrow>Account</Eyebrow>
        <h1 style={{ marginBottom: "var(--space-5)" }}>Privacy and data</h1>
        <AccountNav current="/account/privacy" />

        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <h2>What we send you</h2>
          </div>
          <ConsentForm marketing={marketing} />
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <h2>What you have agreed to</h2>
            <p>Each change is recorded with the version and the date.</p>
          </div>
          <dl className={styles.rows}>
            {agreed.map((c) => (
              <div key={c.kind}>
                <dt>{c.kind === "terms" ? "Terms" : "Privacy notice"}</dt>
                <dd>
                  Version {c.version}, accepted{" "}
                  {new Date(c.recordedAt).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <h2>Get a copy of your data</h2>
            <p>
              Your profile, orders, messages and listings, as a file you can download. It takes up
              to 30 days and we email you when it is ready.
            </p>
          </div>
          <ExportSection requests={account.requests} />
        </section>

        <section className={styles.danger}>
          <h2>Delete your account</h2>
          <p style={{ fontSize: "var(--text-sm)" }}>
            This cannot be undone. Before you ask for it, here is what happens:
          </p>
          <ul className={styles.dangerList}>
            <li>Your profile, messages and saved items are removed or anonymised.</li>
            <li>Your listings are taken down.</li>
            <li>
              Records of completed orders and payments are kept in anonymised form, because we are
              required to keep them.
            </li>
            <li>Reviews you left stay, with your name removed.</li>
            <li>Open orders and bookings must be finished or cancelled first.</li>
          </ul>
          <DeletionSection
            openOrderCount={account.openOrderCount}
            requests={account.requests}
          />
        </section>
      </div>
    </Page>
  );
}
