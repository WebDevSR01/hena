import type { Metadata } from "next";
import { AccountFootLinks, AccountFrame, FederatedOptions } from "../AccountChrome";
import { SignUpForm } from "./SignUpForm";

export const metadata: Metadata = {
  title: "Create an account",
  robots: { index: false, follow: false },
};

export default function SignUpPage() {
  return (
    <AccountFrame
      title="Create an account"
      foot={<AccountFootLinks current="sign-up" />}
    >
      <SignUpForm />
      <FederatedOptions action="Sign up" />
    </AccountFrame>
  );
}
