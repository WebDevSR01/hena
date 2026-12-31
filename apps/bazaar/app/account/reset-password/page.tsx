import Link from "next/link";
import type { Metadata } from "next";
import { AccountFrame } from "../AccountChrome";
import { ResetForm } from "./ResetForm";

export const metadata: Metadata = {
  title: "Reset your password",
  robots: { index: false, follow: false },
};

export default function ResetPasswordPage() {
  return (
    <AccountFrame
      title="Reset your password"
      lede="We will email you a link to set a new one."
      foot={
        <p>
          Remembered it? <Link href="/account/sign-in">Back to sign in</Link>
        </p>
      }
    >
      <ResetForm />
    </AccountFrame>
  );
}
