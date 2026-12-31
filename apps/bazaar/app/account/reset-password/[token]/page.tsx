import type { Metadata } from "next";
import { AccountFrame } from "../../AccountChrome";
import { SetPasswordForm } from "./SetPasswordForm";

export const metadata: Metadata = {
  title: "Set a new password",
  robots: { index: false, follow: false },
};

/**
 * Landing page for the emailed reset link.
 *
 * The token is read here and never sent to the browser's JavaScript. The API
 * must treat it as single use and expiring; an already-used link has to fail
 * closed, with an offer to request a fresh one.
 */
export default async function SetPasswordPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  await params;
  return (
    <AccountFrame
      title="Set a new password"
      lede="Choose a password you do not use anywhere else."
    >
      <SetPasswordForm />
    </AccountFrame>
  );
}
