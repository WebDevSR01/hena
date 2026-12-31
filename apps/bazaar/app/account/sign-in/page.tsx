import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession, safeNext } from "@/lib/session";
import { AccountFootLinks, AccountFrame, FederatedOptions } from "../AccountChrome";
import { SignInForm } from "./SignInForm";

export const metadata: Metadata = {
  title: "Sign in",
  // Account pages must never be indexed.
  robots: { index: false, follow: false },
};

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const target = safeNext(next);

  /* Already signed in: there is nothing to do here. Sent on to wherever they
     were headed, or to the account page. */
  if (await getSession()) redirect(target ?? "/account");

  return (
    <AccountFrame title="Sign in" foot={<AccountFootLinks current="sign-in" />}>
      <SignInForm next={target ?? undefined} />
      <FederatedOptions action="Sign in" />
    </AccountFrame>
  );
}
